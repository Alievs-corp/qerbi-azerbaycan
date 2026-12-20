import { describe, expect, it } from "vitest";
import {
  getArticle, getArticles, getLatestArticles, getPage, getPeople, getPerson,
  getRegion, getRegions, getSettlement, getTimeline,
} from "@/lib/content";

const unique = (xs: string[]) => new Set(xs).size === xs.length;

describe("articles", () => {
  it("filters by category and sorts newest first", () => {
    const tarix = getArticles("tarix");
    expect(tarix.length).toBeGreaterThan(0);
    expect(tarix.every((a) => a.categories.includes("tarix"))).toBe(true);
    const dates = tarix.map((a) => a.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });
  it("returns the latest n articles", () => {
    expect(getLatestArticles(6)).toHaveLength(6);
  });
  it("finds an article by slug", () => {
    expect(getArticle("irevan-xanligi")?.title).toBe("İrəvan xanlığı");
    expect(getArticle("nope")).toBeUndefined();
  });
  it("has unique slugs", () => {
    expect(unique(getArticles().map((a) => a.slug))).toBe(true);
  });
});

describe("people", () => {
  it("has unique slugs and finds by slug", () => {
    const people = getPeople();
    expect(unique(people.map((p) => p.slug))).toBe(true);
    expect(getPerson(people[0].slug)?.name).toBe(people[0].name);
  });
});

describe("regions", () => {
  it("sorts regions with Azerbaijani collation, Abaran first", () => {
    expect(getRegions()[0].name).toBe("Abaran");
  });
  it("has unique region slugs and unique settlement slugs within a region", () => {
    const regions = getRegions();
    expect(unique(regions.map((r) => r.slug))).toBe(true);
    for (const r of regions) expect(unique(r.settlements.map((s) => s.slug))).toBe(true);
  });
  it("finds a region and a settlement", () => {
    expect(getRegion("goyce")?.name).toBe("Göyçə");
    expect(getSettlement("goyce", "cil")?.name).toBe("Cil");
    expect(getSettlement("goyce", "nope")).toBeUndefined();
  });
});

describe("pages and timeline", () => {
  it("loads a static page", () => {
    expect(getPage("haqqimizda").title).toContain("Qərbi Azərbaycan");
  });
  it("drops old-site navigation leftovers from static pages", () => {
    const texts = getPage("menbeler").blocks.concat(getPage("layihe-haqqinda").blocks).map((b) => b.text);
    expect(texts).not.toContain("Ana səhifəyə qayıt");
    expect(texts).not.toContain("Tariximiz · Yaddaşımız · İrsimiz");
  });
  it("every timeline point links to an existing article", () => {
    const t = getTimeline();
    expect(t.length).toBeGreaterThanOrEqual(5);
    for (const p of t) expect(getArticle(p.articleSlug), p.articleSlug).toBeDefined();
  });
});
