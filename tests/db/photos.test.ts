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
const { createPhoto, updatePhoto, deletePhoto } = await import("@/app/actions/photos");
const { getPhotos } = await import("@/lib/content");
const { resetDb } = await import("./helpers");

const form = (over: Record<string, string> = {}) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ image: "/uploads/a.jpg", title: "Göyçə gölü", description: "", place: "", ...over })) fd.append(k, v);
  return fd;
};
const redirectTo = (path: string) => expect.objectContaining({ digest: expect.stringContaining(path) });
const add = (over: Record<string, string> = {}) =>
  expect(createPhoto({}, form(over))).rejects.toEqual(redirectTo("/admin/videolar/?saxlandi="));

beforeEach(async () => {
  await resetDb();
  store.clear();
  await createSession("admin");
});

describe("photos", () => {
  it("lists the newest first", async () => {
    await add({ place: "Göyçə", description: "Sahil" });
    await add({ image: "/uploads/b.jpg", title: "Zəngəzur" });
    const photos = await getPhotos();
    expect(photos.map((p) => p.title)).toEqual(["Zəngəzur", "Göyçə gölü"]);
    expect(photos[1]).toMatchObject({ image: "/uploads/a.jpg", place: "Göyçə", description: "Sahil" });
    expect(photos[0].place).toBeUndefined();
  });

  it("needs a photo and a title", async () => {
    expect(await createPhoto({}, form({ image: "", title: " " }))).toEqual({
      errors: { image: "Şəkil seçin", title: "Başlıq tələb olunur" },
    });
    expect(await createPhoto({}, form({ image: "javascript:alert(1)" }))).toEqual({ errors: { image: "Şəkil ünvanı düzgün deyil" } });
    expect(await prisma.photo.count()).toBe(0);
  });

  it("edits and deletes", async () => {
    await add();
    const { id } = await prisma.photo.findFirstOrThrow();
    await expect(updatePhoto(id, {}, form({ title: "Yeni ad" }))).rejects.toEqual(redirectTo("/admin/videolar/"));
    expect(await updatePhoto(id, {}, form({ image: "" }))).toEqual({ errors: { image: "Şəkil seçin" } });
    expect((await getPhotos())[0]).toMatchObject({ title: "Yeni ad", image: "/uploads/a.jpg" });
    await expect(deletePhoto(id)).rejects.toEqual(redirectTo("/admin/videolar/?silindi="));
    expect(await updatePhoto(id, {}, form())).toEqual({ errors: { form: "Foto tapılmadı. Ola bilər ki, artıq silinib." } });
    expect(await getPhotos()).toEqual([]);
  });

  it("is for the admin only", async () => {
    await add();
    const { id } = await prisma.photo.findFirstOrThrow();
    store.clear();
    await expect(createPhoto({}, form())).rejects.toEqual(redirectTo("/admin/giris/"));
    await expect(updatePhoto(id, {}, form({ title: "x" }))).rejects.toEqual(redirectTo("/admin/giris/"));
    await expect(deletePhoto(id)).rejects.toEqual(redirectTo("/admin/giris/"));
    expect((await getPhotos()).map((p) => p.title)).toEqual(["Göyçə gölü"]);
  });
});
