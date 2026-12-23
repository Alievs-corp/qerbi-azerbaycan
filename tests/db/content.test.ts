import { beforeAll, describe, expect, it } from "vitest";
import {
  getArticle, getArticles, getLatestArticles, getPage, getPeople, getPerson,
  getRegion, getRegions, getSettlement, getTimeline,
} from "@/lib/content";
import { prisma } from "@/lib/db";
import { seed } from "@/prisma/seed";
import { resetDb } from "./helpers";

const unique = (xs: string[]) => new Set(xs).size === xs.length;

beforeAll(async () => {
  await resetDb();
  await seed(prisma);
});

describe("articles", () => {
  it("filters by category and sorts newest first", async () => {
    const tarix = await getArticles("tarix");
    expect(tarix.length).toBeGreaterThan(0);
    expect(tarix.every((a) => a.categories.includes("tarix"))).toBe(true);
    const dates = tarix.map((a) => a.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });
  it("returns the latest n articles and finds by slug", async () => {
    expect(await getLatestArticles(6)).toHaveLength(6);
    expect((await getArticle("irevan-xanligi"))?.title).toBe("İrəvan xanlığı");
    expect(await getArticle("nope")).toBeUndefined();
  });
  it("hides unpublished articles from public queries", async () => {
    await prisma.article.update({ where: { slug: "el-yeridi" }, data: { published: false } });
    expect(await getArticle("el-yeridi")).toBeUndefined();
    expect((await getArticles()).some((a) => a.slug === "el-yeridi")).toBe(false);
    await prisma.article.update({ where: { slug: "el-yeridi" }, data: { published: true } });
  });
  it("returns ISO dates and the Block[] body", async () => {
    const a = (await getArticle("irevan-xanligi"))!;
    expect(a.date).toBe("2026-12-09");
    expect(a.body[0].type).toBe("p");
  });
});

describe("people", () => {
  it("keeps the old site order and finds by slug", async () => {
    const people = await getPeople();
    expect(people).toHaveLength(41);
    expect(people[0].name).toBe("Əfşan Qədimbəyova");
    expect(unique(people.map((p) => p.slug))).toBe(true);
    expect((await getPerson(people[0].slug))?.name).toBe(people[0].name);
  });
});

describe("regions", () => {
  it("sorts with Azerbaijani collation, Abaran first", async () => {
    expect((await getRegions())[0].name).toBe("Abaran");
  });
  it("finds a region and a settlement", async () => {
    expect((await getRegion("goyce"))?.settlements).toHaveLength(87);
    expect((await getSettlement("goyce", "cil"))?.name).toBe("Cil");
    expect(await getSettlement("goyce", "nope")).toBeUndefined();
  });
});

describe("JSON-backed pages and timeline", () => {
  it("still loads static pages and the timeline", async () => {
    expect(getPage("haqqimizda").title).toContain("Qərbi Azərbaycan");
    for (const p of await getTimeline()) expect(p.articleSlug, p.label).toBeDefined();
  });
  it("drops the link of a date whose article is hidden", async () => {
    const slug = (await getTimeline())[0].articleSlug!;
    await prisma.article.update({ where: { slug }, data: { published: false } });
    expect((await getTimeline())[0].articleSlug).toBeUndefined();
    await prisma.article.update({ where: { slug }, data: { published: true } });
  });
});
