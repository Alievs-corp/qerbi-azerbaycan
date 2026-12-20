import { describe, expect, it, vi } from "vitest";

// getPage is JSON-backed; stub the DB module so this unit test needs no database.
vi.mock("@/lib/db", () => ({ prisma: {} }));
const { getPage } = await import("@/lib/content");

describe("getPage", () => {
  it("drops old-site navigation leftovers from static pages", () => {
    const texts = getPage("menbeler").blocks.concat(getPage("layihe-haqqinda").blocks).map((b) => b.text);
    expect(texts).not.toContain("Ana səhifəyə qayıt");
    expect(texts).not.toContain("Tariximiz · Yaddaşımız · İrsimiz");
  });
  it("throws for an unknown page", () => {
    expect(() => getPage("nope")).toThrow("Unknown page: nope");
  });
});
