import { existsSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
let ip = "";
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (store.has(n) ? { name: n, value: store.get(n)! } : undefined),
    set: (n: string, v: string) => void store.set(n, v),
    delete: (n: string) => void store.delete(n),
  }),
  headers: async () => new Headers({ "x-forwarded-for": ip }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/server", () => ({ after: () => {} }));
vi.stubEnv("SESSION_SECRET", "test-secret-test-secret-test-secret-123");
vi.stubEnv("ADMIN_USERNAME", "admin");
vi.stubEnv("S3_BUCKET", "");

const { prisma } = await import("@/lib/db");
const { createSession } = await import("@/lib/auth/session");
const { PART_BYTES } = await import("@/lib/file-rules");
const { cleanUpExpired } = await import("@/lib/submission-files");
const { POST } = await import("@/app/api/material-files/route");
const { PUT } = await import("@/app/api/material-files/[id]/route");
const { GET } = await import("@/app/admin/files/[id]/route");
const { submitMaterial, deleteSubmission } = await import("@/app/actions/submissions");
const { resetDb } = await import("./helpers");

const onDisk = (id: string) => existsSync(path.join(process.cwd(), "storage", "submissions", id));
const mp4 = (size: number) => {
  const b = Buffer.alloc(size, 7);
  b.write("\0\0\0\x18ftypisom", 0, "latin1");
  return b;
};
const start = (name: string, size: number) => POST(new Request("http://x/api/material-files/", { method: "POST", body: JSON.stringify({ name, size }) }));
const put = (id: string, n: number, body: Buffer) =>
  PUT(new Request(`http://x/api/material-files/${id}/?part=${n}`, { method: "PUT", body: new Uint8Array(body), headers: { "content-length": String(body.length) } }), { params: Promise.resolve({ id }) });
const send = async (name: string, body: Buffer) => {
  const { id } = await (await start(name, body.length)).json();
  for (let n = 1; (n - 1) * PART_BYTES < body.length; n++) await put(id, n, body.subarray((n - 1) * PART_BYTES, n * PART_BYTES));
  return id as string;
};
const view = (id: string, range?: string, query = "") => GET(new Request(`http://x/admin/files/${id}/${query}`, { headers: range ? { range } : {} }), { params: Promise.resolve({ id }) });
const form = (files: string[], kind = "Video") => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ name: "Aysel", phone: "050 123 45 67", kind, description: "Kənd toyu" })) fd.append(k, v);
  files.forEach((id) => fd.append("files", id));
  return fd;
};
const redirectTo = (p: string) => expect.objectContaining({ digest: expect.stringContaining(p) });
let n = 0;

beforeEach(async () => {
  await resetDb();
  store.clear();
  ip = `10.1.${++n}.1`;
});

describe("sending a file in parts", () => {
  it("keeps every byte of a file of several parts, even when a part is sent twice", async () => {
    const body = mp4(PART_BYTES + 1000);
    body[PART_BYTES + 5] = 42;
    const { id } = await (await start("toy.mp4", body.length)).json();
    const first = body.subarray(0, PART_BYTES);
    expect(await (await put(id, 1, first)).json()).toEqual({ done: false });
    expect(await (await put(id, 1, first)).json()).toEqual({ done: false });
    expect(await (await put(id, 2, body.subarray(PART_BYTES))).json()).toEqual({ done: true });
    expect(await (await put(id, 2, body.subarray(PART_BYTES))).json()).toEqual({ done: true });
    await createSession("admin");
    expect(Buffer.from(await (await view(id)).arrayBuffer()).equals(body)).toBe(true);
  });
  it("refuses a program renamed to a video, and forgets it", async () => {
    const { id } = await (await start("toy.mp4", 10)).json();
    const res = await put(id, 1, Buffer.from("MZ program"));
    expect([res.status, (await res.json()).error]).toEqual([400, "Bu fayl növü qəbul edilmir"]);
    expect(await prisma.submissionFile.count()).toBe(0);
  });
  it("refuses oversized files, unknown types, and skipped or mis-sized parts", async () => {
    expect((await start("a.exe", 10)).status).toBe(400);
    expect((await start("a.jpg", 21 * 1024 * 1024)).status).toBe(400);
    expect((await start("a.mp4", 201 * 1024 * 1024)).status).toBe(400);
    const { id } = await (await start("a.mp4", PART_BYTES + 5)).json();
    expect((await put(id, 2, Buffer.alloc(5))).status).toBe(400);
    expect((await put(id, 1, mp4(50))).status).toBe(400);
    expect((await put("nope", 1, mp4(50))).status).toBe(404);
  });
  it("allows 25 files an hour from one address", async () => {
    for (let i = 0; i < 25; i++) expect((await start("a.mp4", 50)).status).toBe(200);
    expect((await start("a.mp4", 50)).status).toBe(429);
  });
  it("stops taking files while too many wait for their form", async () => {
    await prisma.submissionFile.createMany({ data: Array.from({ length: 11 }, () => ({ name: "x.mp4", size: 2_000_000_000 })) });
    expect((await start("a.mp4", 50)).status).toBe(503);
  });
  it("cleans up files whose form was never sent, and only those", async () => {
    const [left, kept, fresh] = [await send("a.mp4", mp4(50)), await send("b.mp4", mp4(50)), await send("c.mp4", mp4(50))];
    await submitMaterial({}, form([kept]));
    await prisma.submissionFile.updateMany({ where: { id: { in: [left, kept] } }, data: { createdAt: new Date(Date.now() - 25 * 3600_000) } });
    await cleanUpExpired();
    expect([left, kept, fresh].map(onDisk)).toEqual([false, true, true]);
    expect(await prisma.submissionFile.count()).toBe(2);
  });
});

describe("a submission with files", () => {
  it("attaches the files", async () => {
    const id = await send("toy.mp4", mp4(50));
    expect(await submitMaterial({}, form([id]))).toEqual({ ok: true });
    const s = await prisma.submission.findFirstOrThrow({ include: { files: true } });
    expect(s.files.map((f) => [f.id, f.name, f.type])).toEqual([[id, "toy.mp4", "mp4"]]);
  });
  it("refuses files that are unfinished, unknown, already sent, too many or of the wrong kind", async () => {
    const id = await send("toy.mp4", mp4(50));
    const { id: unfinished } = await (await start("b.mp4", 50)).json();
    const missing = { errors: { files: "Fayl tapılmadı. Onu silib yenidən yükləyin." } };
    expect(await submitMaterial({}, form([unfinished]))).toEqual(missing);
    expect(await submitMaterial({}, form(["x"]))).toEqual(missing);
    expect((await submitMaterial({}, form(Array.from({ length: 6 }, () => crypto.randomUUID())))).errors?.files).toContain("Ən çox 5");
    expect((await submitMaterial({}, form([id], "Foto"))).errors?.files).toContain("Foto");
    expect(await prisma.submission.count()).toBe(0);
    expect(await submitMaterial({}, form([id]))).toEqual({ ok: true });
    ip = "10.250.0.1";
    expect(await submitMaterial({}, form([id]))).toEqual(missing);
    expect(await prisma.submission.count()).toBe(1);
  });
  it("loses its files when deleted", async () => {
    const id = await send("toy.mp4", mp4(50));
    await submitMaterial({}, form([id]));
    await createSession("admin");
    await expect(deleteSubmission((await prisma.submission.findFirstOrThrow()).id)).rejects.toEqual(redirectTo("/admin/muracietler/"));
    expect([onDisk(id), await prisma.submissionFile.count()]).toEqual([false, 0]);
  });
});

describe("viewing a file", () => {
  it("needs an admin session", async () => {
    const id = await send("toy.mp4", mp4(50));
    await expect(view(id)).rejects.toEqual(redirectTo("/admin/giris/"));
  });
  it("serves byte ranges, so a video can be played and wound", async () => {
    const id = await send("toy.mp4", mp4(50));
    await createSession("admin");
    const res = await view(id, "bytes=0-1");
    expect([res.status, res.headers.get("content-range"), res.headers.get("content-length"), res.headers.get("content-type")]).toEqual([206, "bytes 0-1/50", "2", "video/mp4"]);
    expect((await (await view(id, "bytes=40-")).arrayBuffer()).byteLength).toBe(10);
    expect((await (await view(id, "bytes=-5")).arrayBuffer()).byteLength).toBe(5);
    expect((await view(id, "bytes=50-")).status).toBe(416);
  });
  it("only downloads documents, under their own name, and is never cached publicly", async () => {
    const id = await send("arayış.pdf", Buffer.from("%PDF-1.7 mətn"));
    await createSession("admin");
    const h = (await view(id)).headers;
    expect(h.get("content-disposition")).toBe(`attachment; filename*=UTF-8''${encodeURIComponent("arayış.pdf")}`);
    expect([h.get("cache-control"), h.get("x-content-type-options")]).toEqual(["private, no-store", "nosniff"]);
    const video = await send("toy.mp4", mp4(50));
    expect((await view(video)).headers.get("content-disposition")).toMatch(/^inline/);
    expect((await view(video, undefined, "?download")).headers.get("content-disposition")).toMatch(/^attachment/);
    expect((await view("nope")).status).toBe(404);
  });
});
