/**
 * Imports the scraped content (content/*.json) into the database. Safe to run repeatedly: upserts by slug.
 * Usage: npx prisma db seed
 */
import "dotenv/config";
import articles from "../content/articles.json";
import people from "../content/people.json";
import regions from "../content/regions.json";
import type { PrismaClient } from "../lib/generated/prisma/client";

const day = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

export async function seed(prisma: PrismaClient) {
  for (const a of articles) {
    const data = {
      title: a.title, date: day(a.date), categories: a.categories, image: a.image ?? null,
      body: a.body, author: a.author ?? null, sourceUrl: a.sourceUrl,
    };
    await prisma.article.upsert({ where: { slug: a.slug }, create: { slug: a.slug, ...data }, update: data });
  }
  for (const [i, p] of people.entries()) {
    const data = {
      name: p.name, years: p.years ?? null, image: p.image ?? null, excerpt: p.excerpt ?? null,
      body: p.body, sourceUrl: p.sourceUrl, sortOrder: i,
    };
    await prisma.person.upsert({ where: { slug: p.slug }, create: { slug: p.slug, ...data }, update: data });
  }
  let settlements = 0;
  for (const r of regions) {
    const data = { name: r.name, summary: r.summary, source: r.source ?? null };
    const region = await prisma.region.upsert({ where: { slug: r.slug }, create: { slug: r.slug, ...data }, update: data });
    for (const [i, s] of r.settlements.entries()) {
      const sData = { name: s.name, summary: s.summary, body: s.body, status: (s as { status?: string }).status ?? null, sourceUrl: s.sourceUrl, sortOrder: i };
      await prisma.settlement.upsert({
        where: { regionId_slug: { regionId: region.id, slug: s.slug } },
        create: { regionId: region.id, slug: s.slug, ...sData },
        update: sData,
      });
      settlements++;
    }
  }
  return { articles: articles.length, people: people.length, regions: regions.length, settlements };
}

// Run when executed directly (prisma db seed), not when imported by tests.
if (process.argv[1]?.replace(/\\/g, "/").endsWith("prisma/seed.ts")) {
  // No top-level await: tsx runs this file as CommonJS.
  import("../lib/db").then(async ({ prisma }) => {
    try {
      console.log("seeded", await seed(prisma));
    } catch (e) {
      console.error(e);
      process.exitCode = 1;
    } finally {
      await prisma.$disconnect();
    }
  });
}
