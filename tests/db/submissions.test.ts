import { beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
let ip = "10.0.0.1";
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (store.has(n) ? { name: n, value: store.get(n)! } : undefined),
    set: (n: string, v: string) => void store.set(n, v),
    delete: (n: string) => void store.delete(n),
  }),
  headers: async () => new Headers({ "x-forwarded-for": `${ip}, 10.9.9.9` }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

vi.stubEnv("SESSION_SECRET", "test-secret-test-secret-test-secret-123");
vi.stubEnv("ADMIN_USERNAME", "admin");

const { prisma } = await import("@/lib/db");
const { createSession } = await import("@/lib/auth/session");
const { submitMaterial, setSubmissionStatus, deleteSubmission } = await import("@/app/actions/submissions");
const { resetDb } = await import("./helpers");

const form = (over: Record<string, string> = {}) => {
  const fd = new FormData();
  const fields = { name: "Aysel Məmmədova", phone: "+994 50 123 45 67", email: "", kind: "Foto", place: "Göyçə", description: "Babamın evinin fotosu.", link: "", website: "", ...over };
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  return fd;
};
const redirectTo = (path: string) => expect.objectContaining({ digest: expect.stringContaining(path) });
let n = 0;

beforeEach(async () => {
  await resetDb();
  store.clear();
  ip = `10.0.${++n}.1`;
});

describe("submitMaterial", () => {
  it("stores a valid submission as new, with the visitor's IP", async () => {
    expect(await submitMaterial({}, form({ link: "https://drive.google.com/x" }))).toEqual({ ok: true });
    const s = await prisma.submission.findFirstOrThrow();
    expect([s.name, s.kind, s.status, s.ip, s.link, s.email]).toEqual(["Aysel Məmmədova", "Foto", "yeni", ip, "https://drive.google.com/x", null]);
  });
  it("keeps a YouTube link in its full form, next to the other link", async () => {
    const link = "https://drive.google.com/x";
    expect(await submitMaterial({}, form({ link, youtube: " youtu.be/dQw4w9WgXcQ?si=abc " }))).toEqual({ ok: true });
    expect(await submitMaterial({}, form())).toEqual({ ok: true });
    const rows = await prisma.submission.findMany({ orderBy: { id: "asc" } });
    expect(rows.map((s) => [s.link, s.youtube])).toEqual([[link, "https://www.youtube.com/watch?v=dQw4w9WgXcQ"], [null, null]]);
  });
  it("refuses a link that is not a YouTube video", async () => {
    for (const youtube of ["https://vimeo.com/1", "https://youtube.com.evil.az/watch?v=dQw4w9WgXcQ", "javascript:alert(1)"])
      expect(await submitMaterial({}, form({ youtube }))).toEqual({ errors: { youtube: "YouTube linki düzgün deyil" } });
    expect(await prisma.submission.count()).toBe(0);
  });
  it("pretends success but stores nothing when the hidden field is filled (bots)", async () => {
    expect(await submitMaterial({}, form({ website: "http://spam.example" }))).toEqual({ ok: true });
    expect(await prisma.submission.count()).toBe(0);
  });
  it("explains each missing or invalid field", async () => {
    const res = await submitMaterial({}, form({ name: "", phone: "abc", description: " ", link: "drive", email: "x@", kind: "Pul" }));
    expect(res.errors).toEqual({
      name: "Adınızı yazın",
      phone: "Telefon nömrəsi düzgün deyil",
      email: "E-poçt ünvanı düzgün deyil",
      kind: "Material növünü seçin",
      description: "Materialı qısaca təsvir edin",
      link: "Link https:// ilə başlamalıdır",
    });
    expect(await prisma.submission.count()).toBe(0);
  });
  it("accepts five submissions an hour from one address, then asks to wait; others are unaffected", async () => {
    for (let i = 0; i < 5; i++) expect(await submitMaterial({}, form())).toEqual({ ok: true });
    expect((await submitMaterial({}, form())).errors).toEqual({ form: "Çox müraciət göndərildi. Bir saat sonra yenidən cəhd edin." });
    ip = "10.200.0.1";
    expect(await submitMaterial({}, form())).toEqual({ ok: true });
    expect(await prisma.submission.count()).toBe(6);
  });
});

describe("setSubmissionStatus", () => {
  it("needs an admin session", async () => {
    await submitMaterial({}, form());
    const s = await prisma.submission.findFirstOrThrow();
    await expect(setSubmissionStatus(s.id, "oxundu")).rejects.toEqual(redirectTo("/admin/giris/"));
    expect((await prisma.submission.findFirstOrThrow()).status).toBe("yeni");
  });
  it("changes the status and returns to the submission; ignores unknown statuses", async () => {
    await submitMaterial({}, form());
    const s = await prisma.submission.findFirstOrThrow();
    await createSession("admin");
    await expect(setSubmissionStatus(s.id, "derc_edildi")).rejects.toEqual(redirectTo(`/admin/muracietler/${s.id}/`));
    expect((await prisma.submission.findFirstOrThrow()).status).toBe("derc_edildi");
    await setSubmissionStatus(s.id, "silindi").catch(() => {});
    expect((await prisma.submission.findFirstOrThrow()).status).toBe("derc_edildi");
  });
});

describe("deleteSubmission", () => {
  it("needs an admin session, then removes the submission", async () => {
    await submitMaterial({}, form());
    const s = await prisma.submission.findFirstOrThrow();
    await expect(deleteSubmission(s.id)).rejects.toEqual(redirectTo("/admin/giris/"));
    expect(await prisma.submission.count()).toBe(1);
    await createSession("admin");
    await expect(deleteSubmission(s.id)).rejects.toEqual(redirectTo("/admin/muracietler/"));
    expect(await prisma.submission.count()).toBe(0);
  });
});
