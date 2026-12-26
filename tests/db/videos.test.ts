import { beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (store.has(n) ? { name: n, value: store.get(n)! } : undefined),
    set: (n: string, v: string) => void store.set(n, v),
    delete: (n: string) => void store.delete(n),
  }),
  headers: async () => new Headers(),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

vi.stubEnv("SESSION_SECRET", "test-secret-test-secret-test-secret-123");
vi.stubEnv("ADMIN_USERNAME", "admin");

const { prisma } = await import("@/lib/db");
const { createSession } = await import("@/lib/auth/session");
const { createVideo, updateVideo, deleteVideo } = await import("@/app/actions/videos");
const { getVideos } = await import("@/lib/content");
const { resetDb } = await import("./helpers");

const link = (id: string) => `https://youtu.be/${id}`;
const A = "aaaaaaaaaaa", B = "bbbbbbbbbbb", C = "ccccccccccc";
const form = (over: Record<string, string> = {}, pages = ["/", "/foto-video/"]) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ link: link(A), title: "Göyçə gölü", description: "", place: "", ...over })) fd.append(k, v);
  for (const p of pages) fd.append("pages", p);
  return fd;
};
const redirectTo = (path: string) => expect.objectContaining({ digest: expect.stringContaining(path) });
const add = (over: Record<string, string> = {}, pages?: string[]) =>
  expect(createVideo({}, form(over, pages))).rejects.toEqual(redirectTo("/admin/videolar/?saxlandi="));

beforeEach(async () => {
  await resetDb();
  store.clear();
  await createSession("admin");
});

describe("videos", () => {
  it("lists the newest first, as many as asked for", async () => {
    await add({ place: "Göyçə", description: "Sahil" });
    await add({ link: link(B), title: "Zəngəzur" });
    await add({ link: link(C), title: "Dərələyəz" });
    expect((await getVideos()).map((v) => v.youtubeId)).toEqual([C, B, A]);
    expect((await getVideos("/", 2)).map((v) => v.title)).toEqual(["Dərələyəz", "Zəngəzur"]);
    expect((await getVideos())[2]).toMatchObject({ title: "Göyçə gölü", place: "Göyçə", description: "Sahil" });
  });

  it("reports wrong input and a video that is already there", async () => {
    expect(await createVideo({}, form({ link: "https://vimeo.com/1", title: " " }))).toEqual({
      errors: { link: "YouTube linki düzgün deyil", title: "Başlıq tələb olunur" },
    });
    await add();
    expect(await createVideo({}, form())).toEqual({ errors: { link: "Bu video artıq əlavə olunub" } });
    expect(await prisma.video.count()).toBe(1);
  });

  it("edits, keeping or changing the link, and deletes", async () => {
    await add();
    await add({ link: link(B), title: "Zəngəzur" });
    const { id } = await prisma.video.findUniqueOrThrow({ where: { youtubeId: A } });
    await expect(updateVideo(id, {}, form({ title: "Yeni ad" }))).rejects.toEqual(redirectTo("/admin/videolar/"));
    expect((await getVideos())[1].title).toBe("Yeni ad");
    expect(await updateVideo(id, {}, form({ link: link(B) }))).toEqual({ errors: { link: "Bu video artıq əlavə olunub" } });
    await expect(deleteVideo(id)).rejects.toEqual(redirectTo("/admin/videolar/?silindi="));
    expect(await updateVideo(id, {}, form())).toEqual({ errors: { form: "Video tapılmadı. Ola bilər ki, artıq silinib." } });
    expect((await getVideos()).map((v) => v.youtubeId)).toEqual([B]);
  });

  it("shows a video only on the pages chosen for it", async () => {
    await add({}, ["/tariximiz/", "/mahallar/", "/tariximiz/"]);
    await add({ link: link(B), title: "Zəngəzur" }, ["/tariximiz/"]);
    const on = async (page: string) => (await getVideos(page)).map((v) => v.youtubeId);
    expect([await on("/tariximiz/"), await on("/mahallar/"), await on("/")]).toEqual([[B, A], [A], []]);
    const { id, pages } = await prisma.video.findUniqueOrThrow({ where: { youtubeId: A } });
    expect(pages).toEqual(["/tariximiz/", "/mahallar/"]);
    await expect(updateVideo(id, {}, form({}, ["/xatireler/"]))).rejects.toEqual(redirectTo("/admin/videolar/"));
    expect([await on("/tariximiz/"), await on("/xatireler/")]).toEqual([[B], [A]]);
  });

  it("needs at least one page, and only pages of the menu", async () => {
    expect(await createVideo({}, form({}, []))).toEqual({ errors: { pages: "Ən azı bir səhifə seçin" } });
    expect(await createVideo({}, form({}, ["/", "/admin/"]))).toEqual({ errors: { pages: "Səhifə düzgün deyil" } });
  });

  it("puts a video saved without pages on the home page and with the photos and videos, like those from before", async () => {
    await prisma.video.create({ data: { youtubeId: A, title: "Köhnə" } });
    expect([(await getVideos("/")).length, (await getVideos("/foto-video/")).length, (await getVideos("/tariximiz/")).length]).toEqual([1, 1, 0]);
  });

  it("is for the admin only", async () => {
    store.clear();
    await expect(createVideo({}, form())).rejects.toEqual(redirectTo("/admin/giris/"));
    await expect(deleteVideo(1)).rejects.toEqual(redirectTo("/admin/giris/"));
    expect(await prisma.video.count()).toBe(0);
  });
});
