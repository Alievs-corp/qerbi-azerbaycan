import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();
const PHONE = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36";
let ip = "";
let agent = PHONE;
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (store.has(n) ? { name: n, value: store.get(n)! } : undefined),
    set: (n: string, v: string) => void store.set(n, v),
  }),
  headers: async () => new Headers({ "x-forwarded-for": ip, "user-agent": agent }),
}));
vi.stubEnv("SESSION_SECRET", "test-secret-test-secret-test-secret-123");

const { prisma } = await import("@/lib/db");
const { createSession } = await import("@/lib/auth/session");
const { POST } = await import("@/app/api/visit/route");
const { default: Dashboard } = await import("@/app/admin/(panel)/page");
const { visitorCounts } = await import("@/lib/visits");
const { resetDb } = await import("./helpers");

let n = 0;
beforeEach(async () => {
  store.clear(); agent = PHONE; ip = `10.1.0.${++n}`;
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-24T12:00:00Z") });
  await resetDb();
});
afterEach(() => { vi.useRealTimers(); });

describe("counting site visitors", () => {
  it("counts one browser once a day, and another browser separately", async () => {
    expect((await POST()).status).toBe(204);
    await POST();
    expect(await visitorCounts()).toEqual({ today: 1, month: 1, total: 1 });
    store.clear();
    await POST();
    expect(await visitorCounts()).toEqual({ today: 2, month: 2, total: 2 });
  });
  it("starts a new day at midnight in Baku, not in London", async () => {
    vi.setSystemTime(new Date("2026-12-24T19:59:00Z"));
    await POST();
    vi.setSystemTime(new Date("2026-12-24T20:01:00Z"));
    await POST();
    expect(await visitorCounts()).toEqual({ today: 1, month: 2, total: 2 });
  });
  it("counts thirty days back, today included", async () => {
    await prisma.visitDay.createMany({ data: [
      { day: new Date("2026-11-25"), visitors: 5 }, { day: new Date("2026-11-24"), visitors: 100 },
    ] });
    expect(await visitorCounts()).toEqual({ today: 0, month: 5, total: 105 });
  });
  it("leaves out the signed-in admin and crawlers, but not a Cubot phone", async () => {
    await createSession("admin");
    await POST();
    store.clear();
    for (agent of ["Mozilla/5.0 (compatible; Googlebot/2.1)", ""]) await POST();
    expect((await visitorCounts()).total).toBe(0);
    agent = "Mozilla/5.0 (Linux; Android 11; CUBOT NOTE 20) Chrome/140.0";
    await POST();
    expect((await visitorCounts()).total).toBe(1);
  });
  it("stops counting one address that keeps hammering", async () => {
    for (let i = 0; i < 310; i++) { store.clear(); await POST(); }
    expect((await visitorCounts()).total).toBe(300);
  });
  it("shows the three numbers on the admin dashboard", async () => {
    await prisma.visitDay.createMany({ data: [
      { day: new Date("2026-12-24"), visitors: 14 }, { day: new Date("2026-12-01"), visitors: 306 }, { day: new Date("2026-01-01"), visitors: 930 },
    ] });
    const page = renderToStaticMarkup(await Dashboard());
    for (const [label, value] of [["Bu gün", 14], ["Son 30 gün", 320], ["Cəmi", 1250]])
      expect(page).toMatch(new RegExp(`>${value}</dd><dt[^>]*>${label}</dt>`));
  });
});
