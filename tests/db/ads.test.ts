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
const { createAd, updateAd, deleteAd } = await import("@/app/actions/ads");
const { createVideo } = await import("@/app/actions/videos");
const { getAd } = await import("@/lib/content");
const { adStatus } = await import("@/lib/ads");
const { bakuDay } = await import("@/lib/visits");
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
const form = (over: Record<string, string> = {}, places = ["ana-1"]) => {
  const fd = new FormData();
  const base = { source: "sekil", image: "/uploads/a.jpg", file: "", poster: "", link: "", name: "Çay evi", startsOn: "", endsOn: "", active: "on" };
  for (const [k, v] of Object.entries({ ...base, ...over })) fd.append(k, v);
  for (const p of places) fd.append("places", p);
  return fd;
};
const saved = expect.objectContaining({ digest: expect.stringContaining("/admin/reklamlar/?saxlandi=") });
const add = async (over: Record<string, string> = {}, places?: string[]) => {
  await expect(createAd({}, form(over, places))).rejects.toEqual(saved);
  return (await prisma.ad.findFirstOrThrow({ orderBy: { id: "desc" } })).id;
};
const day = (shift: number) => new Date(new Date(bakuDay()).getTime() + shift * 86400_000).toISOString().slice(0, 10);
let n = 0;

beforeEach(async () => {
  await resetDb();
  store.clear();
  ip = `10.2.${++n}.1`;
  await createSession("admin");
});

describe("ads", () => {
  it("show in the places chosen for them, and only there", async () => {
    await add({ link: "example.com/a?b=1" }, ["ana-1", "dik:mahal", "ana-1"]);
    expect(await getAd("ana-1")).toEqual({ id: 1, name: "Çay evi", link: "https://example.com/a?b=1", image: "/uploads/a.jpg", src: undefined, poster: undefined });
    expect((await getAd("dik:mahal"))?.id).toBe(1);
    expect([await getAd("ana-2"), await getAd("enli:mahal"), await getAd("dik:kend")]).toEqual([undefined, undefined, undefined]);
    expect((await prisma.ad.findFirstOrThrow()).places).toEqual(["ana-1", "dik:mahal"]);
  });

  it("take turns when a place has several", async () => {
    await add();
    await add({ name: "İkinci" });
    const random = vi.spyOn(Math, "random");
    const names = [];
    for (const r of [0, 0.99]) { random.mockReturnValue(r); names.push((await getAd("ana-1"))?.name); }
    random.mockRestore();
    expect(names.sort()).toEqual(["Çay evi", "İkinci"]);
  });

  it("show from the first day to the last, both included, and only when active", async () => {
    const seen = async (over: Record<string, string>) => {
      const id = await add(over);
      const ad = await prisma.ad.findUniqueOrThrow({ where: { id } });
      const result = [!!(await getAd("ana-1")), adStatus(ad, bakuDay())];
      await prisma.ad.deleteMany();
      return result;
    };
    expect(await seen({ startsOn: day(0), endsOn: day(0) })).toEqual([true, "live"]);
    expect(await seen({ startsOn: day(1) })).toEqual([false, "soon"]);
    expect(await seen({ endsOn: day(-1) })).toEqual([false, "over"]);
    expect(await seen({ active: "" })).toEqual([false, "off"]);
  });

  it("report wrong input", async () => {
    expect(await createAd({}, form({ name: " ", link: "javascript:alert(1)", image: "", startsOn: "2026-13-01" }, []))).toEqual({
      errors: { name: "Ad tələb olunur", link: "Link düzgün deyil", image: "Şəkil seçin", startsOn: "Tarix düzgün deyil", places: "Ən azı bir yer seçin" },
    });
    expect(await createAd({}, form({ startsOn: day(1), endsOn: day(0) }))).toEqual({ errors: { endsOn: "Bitmə tarixi başlama tarixindən əvvəl ola bilməz" } });
    expect(await createAd({}, form({}, ["/admin/"]))).toEqual({ errors: { places: "Yer düzgün deyil" } });
    expect(await createAd({}, form({ source: "fayl" }))).toEqual({ errors: { file: "Video seçin" } });
    expect(await prisma.ad.count()).toBe(0);
  });

  it("play an uploaded video for everyone, which the clean-up of unsent files spares", async () => {
    const file = await send("ad.mp4", mp4(50));
    expect((await view(file)).status).toBe(404);
    const id = await add({ source: "fayl", file, poster: "/uploads/p.jpg" });
    expect(await getAd("ana-1")).toMatchObject({ src: `/videos/${file}/`, poster: "/uploads/p.jpg", image: undefined });
    await prisma.submissionFile.updateMany({ data: { createdAt: new Date(Date.now() - 25 * 3600_000) } });
    await cleanUpExpired();
    expect([onDisk(file), (await view(file)).status]).toEqual([true, 200]);
    await expect(updateAd(id, {}, form({ source: "fayl", file, name: "Yeni ad" }))).rejects.toEqual(saved);
    expect((await getAd("ana-1"))?.name).toBe("Yeni ad");
    const again = new FormData();
    for (const [k, v] of Object.entries({ source: "fayl", file, title: "Video", pages: "/" })) again.append(k, v);
    expect((await createVideo({}, again)).errors?.file).toContain("Fayl tapılmadı");
  });

  it("can be a video on a social network, also from a short link", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 301, headers: { location: "https://www.tiktok.com/@a/video/6718335390845095173?x=1" } })));
    const id = await add({ source: "link", image: "", embed: "https://vm.tiktok.com/ZMabc/" });
    vi.unstubAllGlobals();
    expect(await getAd("ana-1")).toMatchObject({ embed: "https://www.tiktok.com/@a/video/6718335390845095173", src: undefined, image: undefined });
    expect((await createAd({}, form({ source: "link", embed: "https://vimeo.com/1" }))).errors?.embed).toContain("Bu linkdən video tapılmadı");
    expect(await createAd({}, form({ source: "link", embed: "" }))).toEqual({ errors: { embed: "Videonun linkini yapışdırın" } });
    const file = await send("a.mp4", mp4(50));
    await expect(updateAd(id, {}, form({ source: "fayl", file }))).rejects.toEqual(saved);
    await expect(updateAd(id, {}, form({ source: "link", embed: "https://youtu.be/dQw4w9WgXcQ" }))).rejects.toEqual(saved);
    expect([(await getAd("ana-1"))?.embed, onDisk(file)]).toEqual(["https://www.youtube.com/watch?v=dQw4w9WgXcQ", false]);
  });

  it("drop the old file when it is replaced, turned into a picture, or deleted", async () => {
    const [a, b, c] = [await send("a.mp4", mp4(50)), await send("b.mp4", mp4(50)), await send("c.mp4", mp4(50))];
    const id = await add({ source: "fayl", file: a });
    await expect(updateAd(id, {}, form({ source: "fayl", file: b }))).rejects.toEqual(saved);
    expect([a, b].map(onDisk)).toEqual([false, true]);
    await expect(updateAd(id, {}, form())).rejects.toEqual(saved);
    expect([onDisk(b), (await getAd("ana-1"))?.image]).toEqual([false, "/uploads/a.jpg"]);
    const other = await add({ source: "fayl", file: c });
    await expect(deleteAd(other)).rejects.toEqual(expect.objectContaining({ digest: expect.stringContaining("silindi=") }));
    expect([onDisk(c), await prisma.submissionFile.count()]).toEqual([false, 0]);
    expect(await updateAd(other, {}, form())).toEqual({ errors: { form: "Reklam tapılmadı. Ola bilər ki, artıq silinib." } });
  });

  it("are for the admin only", async () => {
    store.clear();
    const toLogin = expect.objectContaining({ digest: expect.stringContaining("/admin/giris/") });
    await expect(createAd({}, form())).rejects.toEqual(toLogin);
    await expect(updateAd(1, {}, form())).rejects.toEqual(toLogin);
    await expect(deleteAd(1)).rejects.toEqual(toLogin);
    expect(await prisma.ad.count()).toBe(0);
  });
});
