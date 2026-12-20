import { beforeAll, describe, expect, it } from "vitest";
import articlesJson from "@/content/articles.json";
import { prisma } from "@/lib/db";
import { seed } from "@/prisma/seed";
import { resetDb } from "./helpers";

describe("seed", () => {
  beforeAll(resetDb);

  it("imports all scraped content", async () => {
    expect(await seed(prisma)).toEqual({ articles: 27, people: 41, regions: 16, settlements: 88 });
    expect(await prisma.article.count()).toBe(27);
    expect(await prisma.settlement.count()).toBe(88);
  });

  it("is idempotent", async () => {
    await seed(prisma);
    expect(await prisma.article.count()).toBe(27);
    expect(await prisma.person.count()).toBe(41);
    expect(await prisma.region.count()).toBe(16);
    expect(await prisma.settlement.count()).toBe(88);
  });

  it("keeps article text identical to the JSON", async () => {
    const row = await prisma.article.findUniqueOrThrow({ where: { slug: "irevan-xanligi" } });
    const json = articlesJson.find((a) => a.slug === "irevan-xanligi")!;
    expect(row.body).toEqual(json.body);
    expect(row.author).toBe(json.author);
    expect(row.date.toISOString().slice(0, 10)).toBe(json.date);
  });
});
