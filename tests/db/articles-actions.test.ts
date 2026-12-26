import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (store.has(n) ? { name: n, value: store.get(n)! } : undefined),
    set: (n: string, v: string) => void store.set(n, v),
    delete: (n: string) => void store.delete(n),
  }),
  headers: async () => new Headers(),
}));
const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath: (...a: unknown[]) => revalidatePath(...a) }));

vi.stubEnv("SESSION_SECRET", "test-secret-test-secret-test-secret-123");
vi.stubEnv("ADMIN_USERNAME", "admin");

const { prisma } = await import("@/lib/db");
const { createSession } = await import("@/lib/auth/session");
const { createArticle, updateArticle, deleteArticle } = await import("@/app/actions/articles");
const { getArticle } = await import("@/lib/content");
const { resetDb } = await import("./helpers");

const form = (fields: Record<string, string | string[]>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) for (const x of [v].flat()) fd.append(k, x);
  return fd;
};
const valid = (over: Record<string, string | string[]> = {}) =>
  form({ title: "Göyçə mahalı", slug: "", date: "2026-12-20", categories: ["tarix"], image: "", author: "", body: "Birinci paraqraf.\n\nİkinci.", published: "on", ...over });

const redirectTo = (path: string) => expect.objectContaining({ digest: expect.stringContaining(path) });

beforeAll(resetDb);
beforeEach(async () => {
  store.clear();
  revalidatePath.mockClear();
  await prisma.article.deleteMany();
  await createSession("admin");
});

describe("createArticle", () => {
  it("stores the article, refreshes the site and returns to the list", async () => {
    await expect(createArticle({}, valid())).rejects.toEqual(redirectTo("/admin/meqaleler/"));
    const a = await prisma.article.findUniqueOrThrow({ where: { slug: "goyce-mahali" } });
    expect(a.body).toEqual([{ type: "p", text: "Birinci paraqraf." }, { type: "p", text: "İkinci." }]);
    expect(a.published).toBe(true);
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });
  it("stores the extra photos in order, and an edit without them removes them", async () => {
    await createArticle({}, valid({ images: ["/uploads/a.jpg", "/uploads/b.jpg"] })).catch(() => {});
    const a = await prisma.article.findUniqueOrThrow({ where: { slug: "goyce-mahali" } });
    expect(a.images).toEqual(["/uploads/a.jpg", "/uploads/b.jpg"]);
    await updateArticle(a.id, {}, valid()).catch(() => {});
    expect((await prisma.article.findUniqueOrThrow({ where: { id: a.id } })).images).toEqual([]);
  });
  it("refuses an extra photo with a bad address, and more than 20", async () => {
    expect((await createArticle({}, valid({ images: ["javascript:alert(1)"] }))).errors).toEqual({ images: "Şəkil ünvanı düzgün deyil" });
    const many = Array.from({ length: 21 }, (_, i) => `/uploads/${i}.jpg`);
    expect((await createArticle({}, valid({ images: many }))).errors).toEqual({ images: "Ən çox 20 əlavə şəkil ola bilər" });
  });
  it("stores a photo inside the text, and refuses one with a bad address", async () => {
    await createArticle({}, valid({ body: "Bir.\n\n![Göl](/uploads/a.jpg)" })).catch(() => {});
    expect((await prisma.article.findFirstOrThrow()).body).toEqual([{ type: "p", text: "Bir." }, { type: "img", src: "/uploads/a.jpg", text: "Göl" }]);
    expect((await createArticle({}, valid({ body: "![Göl](javascript:alert(1))" }))).errors).toEqual({ body: "Mətndəki şəklin ünvanı düzgün deyil" });
  });
  it("keeps the codes of the YouTube links, one per line, once each; an edit without them removes them", async () => {
    const videos = " https://youtu.be/aaaaaaaaaaa?si=x \n\nyoutube.com/watch?v=bbbbbbbbbbb\r\nhttps://youtu.be/aaaaaaaaaaa";
    await expect(createArticle({}, valid({ videos }))).rejects.toEqual(redirectTo("/admin/meqaleler/"));
    const a = await prisma.article.findFirstOrThrow();
    expect(a.videos).toEqual(["aaaaaaaaaaa", "bbbbbbbbbbb"]);
    expect((await getArticle(a.slug))?.videos).toEqual(a.videos);
    await updateArticle(a.id, {}, valid({ videos: "" })).catch(() => {});
    expect((await prisma.article.findFirstOrThrow()).videos).toEqual([]);
  });
  it("names the link that is not a YouTube video, and takes 20 at most", async () => {
    expect((await createArticle({}, valid({ videos: "https://youtu.be/aaaaaaaaaaa\nhttps://vimeo.com/1" }))).errors).toEqual({ videos: "YouTube linki düzgün deyil: https://vimeo.com/1" });
    const many = Array.from({ length: 21 }, (_, i) => `https://youtu.be/${String(i).padStart(11, "a")}`).join("\n");
    expect((await createArticle({}, valid({ videos: many }))).errors).toEqual({ videos: "Ən çox 20 video ola bilər" });
  });
  it("gives a repeated title the next free slug", async () => {
    await createArticle({}, valid()).catch(() => {});
    await createArticle({}, valid()).catch(() => {});
    expect((await prisma.article.findMany({ orderBy: { id: "asc" } })).map((a) => a.slug)).toEqual(["goyce-mahali", "goyce-mahali-2"]);
  });
  it("returns field errors and stores nothing for invalid input", async () => {
    const res = await createArticle({}, valid({ title: "  ", categories: [], date: "20.12.2026", body: "", image: "javascript:alert(1)" }));
    expect(res.errors).toEqual({
      title: "Başlıq tələb olunur",
      categories: "Ən azı bir kateqoriya seçin",
      date: "Tarix düzgün deyil",
      body: "Mətn tələb olunur",
      image: "Şəkil ünvanı düzgün deyil",
    });
    expect(await prisma.article.count()).toBe(0);
  });
  it("refuses a hand-typed slug that is already taken", async () => {
    await createArticle({}, valid()).catch(() => {});
    expect((await createArticle({}, valid({ title: "Başqa", slug: "goyce-mahali" }))).errors).toEqual({ slug: "Bu slug artıq var" });
  });
  it("redirects to login and stores nothing without a session", async () => {
    store.clear();
    await expect(createArticle({}, valid())).rejects.toEqual(redirectTo("/admin/giris/"));
    expect(await prisma.article.count()).toBe(0);
  });
});

describe("updateArticle and deleteArticle", () => {
  async function seedTwo() {
    await createArticle({}, valid()).catch(() => {});
    await createArticle({}, valid({ title: "İrəvan qalası" })).catch(() => {});
    return prisma.article.findMany({ orderBy: { id: "asc" } });
  }
  it("updates fields, can hide the article and keeps the slug unless changed", async () => {
    const [a] = await seedTwo();
    await expect(updateArticle(a.id, {}, valid({ title: "Göyçə mahalı (yenilənib)", slug: "goyce-mahali", published: "" })))
      .rejects.toEqual(redirectTo("/admin/meqaleler/"));
    const b = await prisma.article.findUniqueOrThrow({ where: { id: a.id } });
    expect([b.title, b.slug, b.published]).toEqual(["Göyçə mahalı (yenilənib)", "goyce-mahali", false]);
  });
  it("refuses a slug that belongs to another article", async () => {
    const [a] = await seedTwo();
    expect((await updateArticle(a.id, {}, valid({ slug: "irevan-qalasi" }))).errors).toEqual({ slug: "Bu slug artıq var" });
  });
  it("deletes, and refuses without a session", async () => {
    const [a, b] = await seedTwo();
    await expect(deleteArticle(a.id)).rejects.toEqual(redirectTo("/admin/meqaleler/"));
    expect(await prisma.article.count()).toBe(1);
    store.clear();
    await expect(deleteArticle(b.id)).rejects.toEqual(redirectTo("/admin/giris/"));
    await expect(updateArticle(b.id, {}, valid())).rejects.toEqual(redirectTo("/admin/giris/"));
    expect(await prisma.article.count()).toBe(1);
  });
});
