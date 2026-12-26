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
const { GET } = await import("@/app/videos/[id]/route");
const { createVideo, updateVideo, deleteVideo } = await import("@/app/actions/videos");
const { submitMaterial } = await import("@/app/actions/submissions");
const { getVideos } = await import("@/lib/content");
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
const view = (id: string, range?: string) => GET(new Request(`http://x/videos/${id}/`, { headers: range ? { range } : {} }), { params: Promise.resolve({ id }) });
const form = (over: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ source: "fayl", file: "", poster: "", link: "", title: "Kənd toyu", description: "", place: "", ...over })) fd.append(k, v);
  fd.append("pages", "/foto-video/");
  return fd;
};
const saved = expect.objectContaining({ digest: expect.stringContaining("/admin/videolar/?saxlandi=") });
const add = async (file: string, over: Record<string, string> = {}) => {
  await expect(createVideo({}, form({ file, ...over }))).rejects.toEqual(saved);
  return (await prisma.video.findUniqueOrThrow({ where: { fileId: file } })).id;
};
let n = 0;

beforeEach(async () => {
  await resetDb();
  store.clear();
  ip = `10.2.${++n}.1`;
  await createSession("admin");
});

describe("a video added as a file", () => {
  it("is listed with its address and poster, and plays in ranges for everyone", async () => {
    const id = await send("toy.mp4", mp4(50));
    await add(id, { poster: "/uploads/a.jpg" });
    expect(await getVideos()).toEqual([expect.objectContaining({ title: "Kənd toyu", src: `/videos/${id}/`, poster: "/uploads/a.jpg", youtubeId: undefined })]);
    store.clear();
    const res = await view(id, "bytes=0-1");
    expect([res.status, res.headers.get("content-range"), res.headers.get("content-type")]).toEqual([206, "bytes 0-1/50", "video/mp4"]);
  });

  it("does not make other files public", async () => {
    const waiting = await send("a.mp4", mp4(50));
    const sent = await send("b.mp4", mp4(50));
    const fd = new FormData();
    for (const [k, v] of Object.entries({ name: "Aysel", phone: "050 123 45 67", kind: "Video", description: "Toy", files: sent })) fd.append(k, v);
    expect(await submitMaterial({}, fd)).toEqual({ ok: true });
    expect([(await view(waiting)).status, (await view(sent)).status, (await view("nope")).status]).toEqual([404, 404, 404]);
    expect((await createVideo({}, form({ file: sent }))).errors?.file).toContain("Fayl tapılmadı");
  });

  it("needs a finished video", async () => {
    expect(await createVideo({}, form({ title: "" }))).toEqual({ errors: { file: "Video seçin", title: "Başlıq tələb olunur" } });
    const { id: unfinished } = await (await start("b.mp4", 50)).json();
    expect((await createVideo({}, form({ file: unfinished }))).errors?.file).toContain("Fayl tapılmadı");
    const pdf = await send("a.pdf", Buffer.from("%PDF-1.7"));
    expect((await createVideo({}, form({ file: pdf }))).errors?.file).toContain("MP4");
    expect(await prisma.video.count()).toBe(0);
  });

  it("survives the clean-up of unsent files", async () => {
    const id = await send("toy.mp4", mp4(50));
    await add(id);
    await prisma.submissionFile.updateMany({ data: { createdAt: new Date(Date.now() - 25 * 3600_000) } });
    await cleanUpExpired();
    expect([onDisk(id), (await view(id)).status]).toEqual([true, 200]);
    // Editing still works long after the upload.
    const video = await prisma.video.findFirstOrThrow();
    await expect(updateVideo(video.id, {}, form({ file: id, title: "Yeni ad" }))).rejects.toEqual(saved);
    expect([(await getVideos())[0].title, onDisk(id)]).toEqual(["Yeni ad", true]);
  });

  it("drops the old file when it is replaced, turned into a YouTube video, or deleted", async () => {
    const [a, b, c] = [await send("a.mp4", mp4(50)), await send("b.mp4", mp4(50)), await send("c.mp4", mp4(50))];
    const id = await add(a);
    await expect(updateVideo(id, {}, form({ file: b }))).rejects.toEqual(saved);
    expect([a, b].map(onDisk)).toEqual([false, true]);
    await expect(updateVideo(id, {}, form({ source: "youtube", link: "https://youtu.be/aaaaaaaaaaa" }))).rejects.toEqual(saved);
    expect([onDisk(b), (await getVideos())[0]]).toEqual([false, expect.objectContaining({ youtubeId: "aaaaaaaaaaa", src: undefined })]);
    const other = await add(c);
    await expect(deleteVideo(other)).rejects.toEqual(expect.objectContaining({ digest: expect.stringContaining("silindi=") }));
    expect([onDisk(c), await prisma.submissionFile.count()]).toEqual([false, 0]);
  });
});
