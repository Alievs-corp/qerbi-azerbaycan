import { beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
let ip = "";
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (store.has(n) ? { name: n, value: store.get(n)! } : undefined),
    set: (n: string, v: string) => void store.set(n, v),
  }),
  headers: async () => new Headers({ "x-forwarded-for": ip }),
}));
vi.stubEnv("SESSION_SECRET", "test-secret-test-secret-test-secret-123");
vi.stubEnv("ADMIN_USERNAME", "admin");

const { prisma } = await import("@/lib/db");
const { createSession } = await import("@/lib/auth/session");
const { POST } = await import("@/app/api/views/[slug]/route");
const { resetDb } = await import("./helpers");

const open = (slug: string) => POST(new Request("http://localhost/", { method: "POST" }), { params: Promise.resolve({ slug }) });
const add = (slug: string, published = true) =>
  prisma.article.create({ data: { slug, title: slug, date: new Date("2026-12-24"), categories: ["tarix"], body: [], published } });

let n = 0;
beforeEach(async () => { store.clear(); ip = `10.0.0.${++n}`; await resetDb(); });

describe("counting article views", () => {
  it("adds one per opening and leaves the edit time alone", async () => {
    const before = await add("a");
    expect(await (await open("a")).json()).toEqual({ views: 1 });
    expect(await (await open("a")).json()).toEqual({ views: 2 });
    const after = await prisma.article.findUniqueOrThrow({ where: { slug: "a" } });
    expect(after.updatedAt).toEqual(before.updatedAt);
  });
  it("does not count the signed-in admin", async () => {
    await add("a");
    await createSession("admin");
    expect(await (await open("a")).json()).toEqual({ views: 0 });
  });
  it("stops counting one address that keeps hammering", async () => {
    await add("a");
    for (let i = 0; i < 65; i++) await open("a");
    expect((await prisma.article.findUniqueOrThrow({ where: { slug: "a" } })).views).toBe(60);
  });
  it("answers 404 for a hidden or unknown article", async () => {
    await add("gizli", false);
    expect((await open("gizli")).status).toBe(404);
    expect((await open("yoxdur")).status).toBe(404);
    expect((await prisma.article.findUniqueOrThrow({ where: { slug: "gizli" } })).views).toBe(0);
  });
});
