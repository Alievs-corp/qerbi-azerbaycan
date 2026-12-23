import { describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (store.has(n) ? { name: n, value: store.get(n)! } : undefined),
    set: (n: string, v: string) => void store.set(n, v),
    delete: (n: string) => void store.delete(n),
  }),
}));

const { signSession, verifySession, createSession, readSession, deleteSession } = await import("@/lib/auth/session");
const { requireAdmin } = await import("@/lib/auth/guard");
const { verifyPassword } = await import("@/lib/auth/password");

const SECRET = "test-secret-test-secret-test-secret-123";

describe("session tokens", () => {
  it("round-trips a signed token", async () => {
    const t = await signSession({ user: "admin" }, SECRET, 60);
    expect(await verifySession(t, SECRET)).toEqual({ user: "admin" });
  });
  it("rejects a token signed with another secret", async () => {
    const t = await signSession({ user: "admin" }, "another-secret-another-secret-another-1", 60);
    expect(await verifySession(t, SECRET)).toBeNull();
  });
  it("rejects an expired token and garbage", async () => {
    const t = await signSession({ user: "admin" }, SECRET, -10);
    expect(await verifySession(t, SECRET)).toBeNull();
    expect(await verifySession("not-a-token", SECRET)).toBeNull();
    expect(await verifySession(undefined, SECRET)).toBeNull();
  });
});

describe("cookie session and guard", () => {
  it("creates, reads and deletes the session cookie", async () => {
    vi.stubEnv("SESSION_SECRET", SECRET);
    vi.stubEnv("ADMIN_USERNAME", "admin");
    await createSession("admin");
    expect(await readSession()).toEqual({ user: "admin" });
    expect(await requireAdmin()).toEqual({ user: "admin" });
    await deleteSession();
    expect(await readSession()).toBeNull();
  });
  it("requireAdmin redirects to the login page without a session", async () => {
    vi.stubEnv("SESSION_SECRET", SECRET);
    store.clear();
    await expect(requireAdmin()).rejects.toMatchObject({ digest: expect.stringContaining("/admin/giris/") });
  });
  it("refuses to work with a short secret", async () => {
    vi.stubEnv("SESSION_SECRET", "short");
    await expect(createSession("admin")).rejects.toThrow("SESSION_SECRET");
  });
});

describe("verifyPassword", () => {
  // bcrypt hash of "duz-sifre" (cost 10)
  const hash = "$2b$10$CwTycUXWue0Thq9StjUM0uJ8Wq0Jj0b2k7d5r6yq2d3Q2gG0y8m2K";
  it("is false for a wrong password and for an empty hash", async () => {
    expect(await verifyPassword("yanlis", hash)).toBe(false);
    expect(await verifyPassword("duz-sifre", "")).toBe(false);
  });
  it("is true for the matching password", async () => {
    const bcrypt = await import("bcryptjs");
    const real = await bcrypt.hash("duz-sifre", 4);
    expect(await verifyPassword("duz-sifre", real)).toBe(true);
  });
});
