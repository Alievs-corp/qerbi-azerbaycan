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
const { updateContact } = await import("@/app/actions/contact");
const { getContact } = await import("@/lib/content");
const { resetDb } = await import("./helpers");

const form = (over: Record<string, string> = {}) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ phone: "055 111 22 33", whatsapp: "", email: "", address: "", ...over })) fd.append(k, v);
  return fd;
};
const redirectTo = (path: string) => expect.objectContaining({ digest: expect.stringContaining(path) });

beforeEach(async () => {
  await resetDb();
  store.clear();
  await createSession("admin");
});

describe("contact details", () => {
  it("shows the built-in number until something is saved, then the saved details", async () => {
    expect((await getContact()).phone).toBe("050 228 29 31");
    await expect(updateContact({}, form({ email: "info@example.az", address: "Bakı" }))).rejects.toEqual(redirectTo("/admin/elaqe/?saxlandi="));
    expect(await getContact()).toEqual({ phone: "055 111 22 33", tel: "+994551112233", whatsappUrl: "https://wa.me/994551112233", email: "info@example.az", address: "Bakı", socials: [] });
    await expect(updateContact({}, form({ phone: "012 555 00 11" }))).rejects.toEqual(redirectTo("/admin/elaqe/"));
    expect(await prisma.contact.count()).toBe(1);
    expect(await getContact()).toMatchObject({ phone: "012 555 00 11", email: "", address: "" });
  });

  it("reports wrong input and saves nothing", async () => {
    expect(await updateContact({}, form({ phone: "abc", whatsapp: "12", email: "yox" }))).toEqual({
      errors: { phone: "Telefon nömrəsi düzgün deyil", whatsapp: "WhatsApp nömrəsi düzgün deyil", email: "E-poçt ünvanı düzgün deyil" },
    });
    expect(await prisma.contact.count()).toBe(0);
  });

  it("saves social links in full form and drops the ones that are emptied", async () => {
    await expect(updateContact({}, form({ instagram: "instagram.com/qerbi", otherSocial: "https://www.linkedin.com/company/qerbi" }))).rejects.toEqual(redirectTo("/admin/elaqe/"));
    expect((await getContact()).socials).toEqual([
      { network: "instagram", label: "Instagram", url: "https://instagram.com/qerbi" },
      { network: "other", label: "linkedin.com", url: "https://www.linkedin.com/company/qerbi" },
    ]);
    await expect(updateContact({}, form())).rejects.toEqual(redirectTo("/admin/elaqe/"));
    expect((await getContact()).socials).toEqual([]);
  });

  it("refuses a link to the wrong network", async () => {
    expect(await updateContact({}, form({ instagram: "https://facebook.com/qerbi", otherSocial: "javascript:alert(1)" }))).toEqual({
      errors: { instagram: "Instagram linki düzgün deyil", otherSocial: "Link düzgün deyil" },
    });
    expect(await prisma.contact.count()).toBe(0);
  });

  it("is for the admin only", async () => {
    store.clear();
    await expect(updateContact({}, form())).rejects.toEqual(redirectTo("/admin/giris/"));
    expect(await prisma.contact.count()).toBe(0);
  });
});
