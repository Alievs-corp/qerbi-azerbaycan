import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import articlesJson from "@/content/articles.json";
import { prisma } from "@/lib/db";
import { seed } from "@/prisma/seed";
import { resetDb } from "./helpers";

describe("seed", () => {
  beforeAll(resetDb);

  it("imports all scraped content", async () => {
    expect(await seed(prisma)).toEqual({ articles: 27, people: 41, regions: 15, settlements: 89 });
    expect(await prisma.article.count()).toBe(27);
    expect(await prisma.settlement.count()).toBe(89);
  });

  it("is idempotent", async () => {
    await seed(prisma);
    expect(await prisma.article.count()).toBe(27);
    expect(await prisma.person.count()).toBe(41);
    expect(await prisma.region.count()).toBe(15);
    expect(await prisma.settlement.count()).toBe(89);
  });

  it("keeps article text identical to the JSON", async () => {
    const row = await prisma.article.findUniqueOrThrow({ where: { slug: "irevan-xanligi" } });
    const json = articlesJson.find((a) => a.slug === "irevan-xanligi")!;
    expect(row.body).toEqual(json.body);
    expect(row.author).toBe(json.author);
    expect(row.date.toISOString().slice(0, 10)).toBe(json.date);
  });

  it("moves the village Dərəçiçək out of the list of mahals in a database seeded before the fix", async () => {
    const sql = readFileSync("prisma/migrations/20261223120000_derecicek_village/migration.sql", "utf8").replace(/^--.*$/gm, "");
    const migrate = async () => { for (const q of sql.split(";")) if (q.trim()) await prisma.$executeRawUnsafe(q); };
    await prisma.settlement.deleteMany({ where: { region: { slug: "derecicek" } } });
    await prisma.region.create({ data: { slug: "derecicek-2", name: "Dərəçiçək", summary: "Redaktə olunmuş mətn" } });
    await migrate();
    await migrate();
    expect(await prisma.region.findUnique({ where: { slug: "derecicek-2" } })).toBeNull();
    const villages = await prisma.settlement.findMany({ where: { region: { slug: "derecicek" } } });
    expect(villages).toHaveLength(1);
    expect(villages[0]).toMatchObject({ slug: "derecicek", summary: "Redaktə olunmuş mətn", body: [{ type: "p", text: "Redaktə olunmuş mətn" }] });
  });

  it("repairs broken names in a database seeded before the fix, keeping admin edits", async () => {
    const sql = readFileSync("prisma/migrations/20261223170000_people_names/migration.sql", "utf8").replace(/^--.*$/gm, "");
    const migrate = async () => { for (const q of sql.split(";")) if (q.trim()) await prisma.$executeRawUnsafe(q); };
    await prisma.person.update({
      where: { slug: "haci-suleyman-qacar-irevani" },
      data: { slug: "haci-sul-yman-qacar-irevani", name: "Hacı Sül\u0435yman Qacar İrəvani", body: [{ type: "p", text: "Redaktə: h\u0435yvan" }] },
    });
    await prisma.person.update({
      where: { slug: "maqsud-memmedov" },
      data: {
        slug: "dovlet-idareciliyinden-repressiya-qurbanligina-maqsud-memmedovun-omur-yolu",
        name: "Dövlət idarəçiliyindən repressiya qurbanlığına: Maqsud Məmmədovun ömür yolu",
        image: "/media/5ad758c3a08cbb599ce41bffe69aa64f.png",
      },
    });
    await migrate();
    await migrate();
    expect(await prisma.person.findUnique({ where: { slug: "haci-suleyman-qacar-irevani" } }))
      .toMatchObject({ name: "Hacı Süleyman Qacar İrəvani", body: [{ type: "p", text: "Redaktə: heyvan" }] });
    expect(await prisma.person.findUnique({ where: { slug: "maqsud-memmedov" } }))
      .toMatchObject({ name: "Maqsud Məmmədov", image: "/media/5ad758c3a08cbb599ce41bffe69aa64f.jpg" });
    expect(await prisma.person.count()).toBe(41);
  });
});
