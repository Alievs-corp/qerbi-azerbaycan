import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  parseArticleList, parseArticleDetail, parsePeopleList, parsePersonDetail,
  parseRegionList, parseRegionDetail, parseSettlementDetail, parseStaticPage,
} from "@/scripts/scrape/parse";

const fx = (name: string) =>
  readFileSync(path.join(import.meta.dirname, "../../scripts/scrape/__fixtures__", name), "utf8");
const allText = (blocks: { text: string }[]) => blocks.map((b) => b.text).join("\n");

describe("parseArticleList", () => {
  it("reads the tarix list with titles, dates and images", () => {
    const items = parseArticleList(fx("tarix-list.html"));
    expect(items).toHaveLength(15);
    expect(items[0]).toMatchObject({
      title: "İrəvanda Azərbaycan dilində mətbuatın tarixi",
      date: "10.12.2026",
      url: "/news-detail.php?slug=i-revanda-azerbaycan-dilinde-metbuatin-tarixi",
      image: "/uploads/news/eb41779215b6e7e8b1a4f6fb90918635.jpg",
    });
  });
  it("reads the medeni-irs list (different markup)", () => {
    const items = parseArticleList(fx("medeni-irs-list.html"));
    expect(items[0]).toMatchObject({
      title: "İrəvan Dövlət Azərbaycan Dram Teatrının tarixi və inkişaf yolu",
      url: "medeni-irs.php?id=36",
      date: "10.12.2026",
    });
    expect(items.length).toBeGreaterThanOrEqual(10);
  });
  it("reads the home page latest news", () => {
    const items = parseArticleList(fx("home.html"));
    expect(items).toHaveLength(6);
    expect(items[0].title).toBe("İrəvan Dövlət Azərbaycan Dram Teatrının tarixi və inkişaf yolu");
  });
});

describe("parseArticleDetail", () => {
  const a = parseArticleDetail(fx("article-irevan-xanligi.html"));
  it("reads title, ISO date and image", () => {
    expect(a.title).toBe("İrəvan xanlığı");
    expect(a.date).toBe("2026-12-09");
    expect(a.image).toBe("/uploads/news/83183b848afa37e0cc55744ec9131b1d.jpg");
  });
  it("splits the body on <br> into paragraphs", () => {
    expect(a.body.length).toBeGreaterThan(30);
    expect(a.body[0].text.startsWith("XVIII əsrin ortalarında")).toBe(true);
    expect(a.body.every((b) => b.type === "p" && b.text.trim() !== "")).toBe(true);
  });
  it("moves the trailing signature to author", () => {
    expect(a.author).toBe("Nazim Mustafa, tarix üzrə fəlsəfə doktoru");
    expect(allText(a.body)).not.toContain("Nazim Mustafa");
  });
  it("keeps a closing sentence that ends with punctuation in the body", () => {
    const e = parseArticleDetail(fx("article-el-yeridi.html"));
    expect(e.author).toBeUndefined();
    expect(e.body.at(-1)!.text).toBe("…Beləcə boşaldı kənd.");
  });
  it("drops the view counter", () => {
    expect(allText(a.body)).not.toContain("Baxış sayı");
  });
  it("reads the medeni-irs detail markup", () => {
    const m = parseArticleDetail(fx("medeni-irs-36.html"));
    expect(m.title).toBe("İrəvan Dövlət Azərbaycan Dram Teatrının tarixi və inkişaf yolu");
    expect(m.image).toBe("/uploads/news/ce1fdac36c1b5d1163176a33a87cbfdf.jpg");
    expect(m.date).toBe("2026-12-10");
    expect(m.body[0].text.startsWith("İrəvan Azərbaycan Teatrı")).toBe(true);
  });
});

describe("people", () => {
  it("lists people, with no excerpt when the old site had none", () => {
    const people = parsePeopleList(fx("people-list.html"));
    expect(people.length).toBeGreaterThanOrEqual(30);
    const abbas = people.find((p) => p.name === "Abbas Məhəmmədzadə");
    expect(abbas).toBeDefined();
    expect(abbas!.excerpt).toBeUndefined();
    expect(abbas!.url).toBe("/pages/sexsiyyetler.php?id=19");
    expect(abbas!.image).toBe("/uploads/people/2ce28bf3ec863675be9205dcb0e711dc.jpg");
  });
  it("uses the source box as the biography when the body is empty", () => {
    const p = parsePersonDetail(fx("person-19.html"));
    expect(p.years).toBe("1864 — 1919");
    expect(p.body[0].text.startsWith("Abbas Məhəmmədzadə təxminən 1864-ci ildə")).toBe(true);
    expect(p.body.length).toBeGreaterThanOrEqual(3);
  });
  it("reads a person detail", () => {
    const p = parsePersonDetail(fx("person-41.html"));
    expect(p.name).toBe("Əhməd Cəmil");
    expect(p.years).toBe("1913 — 1977");
    expect(p.body.length).toBeGreaterThan(0);
    expect(allText(p.body)).not.toContain("Baxış sayı");
  });
});

describe("regions and settlements", () => {
  it("lists 16 regions including the duplicate Dərəçiçək", () => {
    const regions = parseRegionList(fx("regions-list.html"));
    expect(regions).toHaveLength(16);
    expect(regions.filter((r) => r.name === "Dərəçiçək")).toHaveLength(2);
    expect(regions[0]).toMatchObject({ name: "Abaran", url: "?region=9", summary: "İrəvan xanlığının tarixi mahallarından biri." });
  });
  it("reads a region's source and settlements", () => {
    const r = parseRegionDetail(fx("region-12.html"));
    expect(r.source).toBe("Mənbə: Prezident Kitabxanası — İrəvan xanlığı.");
    expect(r.settlements.filter((s) => s.name === "Ağkilsə")).toHaveLength(2);
    expect(r.settlements[0]).toMatchObject({ name: "Adıyaman", url: "?region=12&settlement=46", summary: "Tarixi Məzrə nahiyəsi kəndi." });
  });
  it("reads settlement body and status without the placeholder sections", () => {
    const s = parseSettlementDetail(fx("settlement-88.html"));
    expect(s.body[0].text.startsWith("Cil kəndi Krasnoselo")).toBe(true);
    expect(s.status).toBe("Yoxlanılıb");
    expect(allText(s.body)).not.toContain("yerləşdiriləcək");
  });
});

describe("parseStaticPage", () => {
  it("reads eyebrow, title and blocks, without back links", () => {
    const p = parseStaticPage(fx("haqqimizda.html"));
    expect(p.eyebrow).toBe("HAQQIMIZDA");
    expect(p.title).toBe("Qərbi Azərbaycan — Tariximiz, yaddaşımız, irsimiz");
    expect(p.blocks).toContainEqual({ type: "h2", text: "Layihə heyəti" });
    expect(p.blocks).toContainEqual({ type: "p", text: "Baş redaktor: _______" });
    expect(allText(p.blocks)).not.toContain("Ana səhifəyə qayıt");
  });
  it("falls back to the page container when there is no <main>", () => {
    const p = parseStaticPage(fx("material-gonder.html"));
    expect(p.eyebrow).toBe("ORTAQ TARİXİMİZİ QORUYAQ");
    expect(p.title).toBe("Öz kəndinin tarixini yaşat");
    expect(p.blocks[0].text.startsWith("Hər kəndin bir tarixi")).toBe(true);
    expect(allText(p.blocks)).not.toContain("QƏRBİ AZƏRBAYCAN");
  });
  it("collapses wrapped whitespace and keeps list items", () => {
    const p = parseStaticPage(fx("layihe-haqqinda.html"));
    expect(p.blocks).toContainEqual({ type: "li", text: "Qərbi Azərbaycanın tarixi və coğrafiyasının araşdırılması;" });
    expect(p.blocks.some((b) => b.text.includes("  ") || b.text.includes("\n"))).toBe(false);
  });
});
