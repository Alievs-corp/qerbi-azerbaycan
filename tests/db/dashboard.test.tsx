import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it } from "vitest";
import Dashboard from "@/app/admin/(panel)/page";
import { prisma } from "@/lib/db";
import { resetDb } from "./helpers";

const add = (slug: string, views: number) =>
  prisma.article.create({ data: { slug, title: `Məqalə ${slug}`, date: new Date("2026-12-24"), categories: ["tarix"], body: [], published: true, views } });
const html = async () => renderToStaticMarkup(await Dashboard());

beforeEach(resetDb);

describe("article views on the admin dashboard", () => {
  it("shows the total and the five most read articles, most read first", async () => {
    for (const [slug, views] of [["a", 3], ["b", 50], ["c", 7], ["d", 1], ["e", 20], ["f", 2], ["g", 0]] as const) await add(slug, views);
    const page = await html();
    expect(page).toContain("Cəmi 83 baxış");
    expect([...page.matchAll(/Məqalə ([a-g])</g)].map((m) => m[1])).toEqual(["b", "e", "c", "a", "f"]);
  });
  it("leaves unread articles out and says so when nothing has been read", async () => {
    await add("a", 0);
    const page = await html();
    expect(page).toContain("Hələ baxış yoxdur");
    expect(page).not.toContain("Məqalə a<");
  });
});
