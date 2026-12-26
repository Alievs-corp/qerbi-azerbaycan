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
const { createPerson, updatePerson, deletePerson } = await import("@/app/actions/people");
const { createRegion, updateRegion, deleteRegion, createSettlement, updateSettlement, deleteSettlement } = await import("@/app/actions/regions");
const { getPerson, getRegion, getSettlement } = await import("@/lib/content");
const { resetDb } = await import("./helpers");

const form = (fields: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  return fd;
};
const redirectTo = (path: string) => expect.objectContaining({ digest: expect.stringContaining(path) });
const swallow = (p: Promise<unknown>) => p.catch(() => undefined);

beforeEach(async () => {
  await resetDb();
  store.clear();
  await createSession("admin");
});

describe("people", () => {
  const person = (over: Record<string, string> = {}) =>
    form({ name: "Həsən Seyidzadə", slug: "", years: "1912 — 1979", image: "", excerpt: "Yazıçı.", body: "Bioqrafiya.", ...over });

  it("creates at the end of the list, updates and deletes", async () => {
    await prisma.person.create({ data: { slug: "evvelki", name: "Əvvəlki", body: [], sortOrder: 4 } });
    await expect(createPerson({}, person())).rejects.toEqual(redirectTo("/admin/sexsiyyetler/"));
    const p = await prisma.person.findUniqueOrThrow({ where: { slug: "hesen-seyidzade" } });
    expect([p.years, p.excerpt, p.sortOrder]).toEqual(["1912 — 1979", "Yazıçı.", 5]);

    await swallow(updatePerson(p.id, {}, person({ slug: "hesen-seyidzade", years: "", excerpt: "" })));
    const q = await prisma.person.findUniqueOrThrow({ where: { id: p.id } });
    expect([q.years, q.excerpt]).toEqual([null, null]);

    await expect(deletePerson(p.id)).rejects.toEqual(redirectTo("/admin/sexsiyyetler/"));
    expect(await prisma.person.count({ where: { id: p.id } })).toBe(0);
  });
  it("keeps YouTube videos", async () => {
    await swallow(createPerson({}, person({ videos: "https://youtu.be/aaaaaaaaaaa" })));
    expect((await getPerson("hesen-seyidzade"))?.videos).toEqual(["aaaaaaaaaaa"]);
    expect((await createPerson({}, person({ videos: "salam" }))).errors).toEqual({ videos: "YouTube linki düzgün deyil: salam" });
  });
  it("validates the name and body", async () => {
    expect((await createPerson({}, person({ name: " ", body: "" }))).errors).toEqual({ name: "Ad tələb olunur", body: "Mətn tələb olunur" });
  });
  it("refuses without a session", async () => {
    store.clear();
    await expect(createPerson({}, person())).rejects.toEqual(redirectTo("/admin/giris/"));
    expect(await prisma.person.count()).toBe(0);
  });
});

describe("regions and settlements", () => {
  const regionForm = (over: Record<string, string> = {}) => form({ name: "Göyçə", slug: "", summary: "Mahal.", source: "", ...over });
  const villageForm = (over: Record<string, string> = {}) => form({ name: "Ağkilsə", slug: "", summary: "Kənd.", body: "", status: "", ...over });

  async function region(name: string) {
    await swallow(createRegion({}, regionForm({ name })));
    return prisma.region.findFirstOrThrow({ where: { name } });
  }

  it("creates and renames a region; refuses a taken slug", async () => {
    const g = await region("Göyçə");
    expect(g.slug).toBe("goyce");
    await region("Zəngibasar");
    expect((await updateRegion(g.id, {}, regionForm({ slug: "zengibasar" }))).errors).toEqual({ slug: "Bu slug artıq var" });
    await expect(updateRegion(g.id, {}, regionForm({ name: "Göyçə mahalı", slug: "goyce" }))).rejects.toEqual(redirectTo(`/admin/mahallar/${g.id}/`));
    expect((await prisma.region.findUniqueOrThrow({ where: { id: g.id } })).name).toBe("Göyçə mahalı");
  });

  it("keeps YouTube videos of a region and a village", async () => {
    const g = await region("Göyçə");
    await swallow(updateRegion(g.id, {}, regionForm({ videos: "https://youtu.be/aaaaaaaaaaa" })));
    await swallow(createSettlement(g.id, {}, villageForm({ videos: "https://youtu.be/bbbbbbbbbbb" })));
    expect((await getRegion("goyce"))?.videos).toEqual(["aaaaaaaaaaa"]);
    expect((await getSettlement("goyce", "agkilse"))?.videos).toEqual(["bbbbbbbbbbb"]);
  });

  it("saves, clears and checks the photo of a region and a village", async () => {
    const g = await region("Göyçə");
    expect(g.image).toBeNull();
    await swallow(updateRegion(g.id, {}, regionForm({ image: "/uploads/goyce.jpg" })));
    await swallow(createSettlement(g.id, {}, villageForm({ image: "/uploads/agkilse.jpg" })));
    const s = await prisma.settlement.findFirstOrThrow();
    expect((await getRegion("goyce"))?.image).toBe("/uploads/goyce.jpg");
    expect((await getSettlement("goyce", "agkilse"))?.image).toBe("/uploads/agkilse.jpg");

    const bad = { image: "Şəkil ünvanı düzgün deyil" };
    expect((await updateRegion(g.id, {}, regionForm({ image: "javascript:alert(1)" }))).errors).toEqual(bad);
    expect((await updateSettlement(s.id, {}, villageForm({ image: "javascript:alert(1)" }))).errors).toEqual(bad);

    await swallow(updateRegion(g.id, {}, regionForm()));
    await swallow(updateSettlement(s.id, {}, villageForm()));
    expect((await getRegion("goyce"))?.image).toBeUndefined();
    expect((await getSettlement("goyce", "agkilse"))?.image).toBeUndefined();
  });

  it("numbers repeated village names within a region but not across regions", async () => {
    const g = await region("Göyçə");
    const z = await region("Zəngibasar");
    await expect(createSettlement(g.id, {}, villageForm())).rejects.toEqual(redirectTo(`/admin/mahallar/${g.id}/`));
    await swallow(createSettlement(g.id, {}, villageForm()));
    await swallow(createSettlement(z.id, {}, villageForm()));
    const slugs = (await prisma.settlement.findMany({ orderBy: { id: "asc" }, select: { regionId: true, slug: true } }));
    expect(slugs).toEqual([
      { regionId: g.id, slug: "agkilse" }, { regionId: g.id, slug: "agkilse-2" }, { regionId: z.id, slug: "agkilse" },
    ]);
    expect((await prisma.settlement.findMany({ where: { regionId: g.id }, orderBy: { id: "asc" } })).map((s) => s.sortOrder)).toEqual([0, 1]);
  });

  it("uses the summary as the body when the body is left empty", async () => {
    const g = await region("Göyçə");
    await swallow(createSettlement(g.id, {}, villageForm()));
    expect((await prisma.settlement.findFirstOrThrow()).body).toEqual([{ type: "p", text: "Kənd." }]);
  });

  it("refuses to delete a region that still has villages, then deletes once they are gone", async () => {
    const g = await region("Göyçə");
    await swallow(createSettlement(g.id, {}, villageForm()));
    expect(await deleteRegion(g.id)).toEqual({ errors: { form: "Əvvəlcə bu mahalın kəndlərini silin" } });
    const s = await prisma.settlement.findFirstOrThrow();
    await expect(updateSettlement(s.id, {}, villageForm({ name: "Ağkilsə (yeni)", slug: "agkilse", status: "Yoxlanılıb" }))).rejects.toEqual(redirectTo(`/admin/mahallar/${g.id}/`));
    expect((await prisma.settlement.findUniqueOrThrow({ where: { id: s.id } })).status).toBe("Yoxlanılıb");
    await expect(deleteSettlement(s.id)).rejects.toEqual(redirectTo(`/admin/mahallar/${g.id}/`));
    await expect(deleteRegion(g.id)).rejects.toEqual(redirectTo("/admin/mahallar/"));
    expect(await prisma.region.count()).toBe(0);
  });

  it("refuses every region and village change without a session", async () => {
    const g = await region("Göyçə");
    store.clear();
    await expect(createRegion({}, regionForm({ name: "Abaran" }))).rejects.toEqual(redirectTo("/admin/giris/"));
    await expect(createSettlement(g.id, {}, villageForm())).rejects.toEqual(redirectTo("/admin/giris/"));
    await expect(deleteRegion(g.id)).rejects.toEqual(redirectTo("/admin/giris/"));
    expect([await prisma.region.count(), await prisma.settlement.count()]).toEqual([1, 0]);
  });
});
