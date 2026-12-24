import { describe, expect, it } from "vitest";
import { articleJsonLd, breadcrumbJsonLd, serializeJsonLd } from "@/lib/json-ld";
import { llmsText } from "@/lib/llms";
import { DESCRIPTIONS, PUBLIC_PAGES, bodyDescription, excerpt, isThin, pageMeta, regionDescription, settlementDescription, staticMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import type { Article, Region, Settlement } from "@/lib/types";

const words = (n: number) => Array.from({ length: n }, () => "söz").join(" ");
const village = (slug: string, text: string): Settlement => ({
  slug, name: slug, summary: text, body: [{ type: "p", text }], sourceUrl: "",
});
const region = (settlements: Settlement[], summary = "Qısa."): Region => ({ slug: "r", name: "R", summary, settlements, sourceUrl: "" });
const article: Article = { slug: "a", title: "A </script>", date: "2026-01-02", categories: ["tarix"], body: [], sourceUrl: "" };

describe("descriptions", () => {
  it("gives every fixed page its own", () => {
    const all = PUBLIC_PAGES.map((p) => DESCRIPTIONS[p.href]);
    expect(all.every(Boolean)).toBe(true);
    expect(new Set(all).size).toBe(Object.keys(DESCRIPTIONS).length);
  });
  it("tells villages with the same placeholder apart", () => {
    expect(settlementDescription(village("a", "Eyni."), "R")).not.toBe(settlementDescription(village("b", "Eyni."), "R"));
    expect(regionDescription(region([]))).toBe("R mahalı. Qısa.");
  });
  it("cuts at a word and skips opening lines too short to describe the page", () => {
    expect(excerpt("bir iki üç", 8)).toBe("bir iki…");
    const long = "Bu cümlə səhifənin nədən bəhs etdiyini kifayət qədər aydın şəkildə izah edir.";
    expect(bodyDescription([{ type: "p", text: "Ad Soyad" }, { type: "p", text: long }])).toBe(long);
    expect(bodyDescription([{ type: "img", src: "/uploads/a.jpg", text: long }, { type: "p", text: "Mətn" }])).toBe("Mətn");
  });
});

describe("canonical", () => {
  it("is the page's absolute address and leaves the default title in place", () => {
    expect(pageMeta("/x/").alternates?.canonical).toBe(`${siteUrl()}/x/`);
    expect(staticMeta("/")).not.toHaveProperty("title");
  });
});

describe("isThin", () => {
  it("counts a page's own words and flips back when text is added", () => {
    expect(isThin(village("a", words(49)))).toBe(true);
    expect(isThin(village("a", words(50)))).toBe(false);
    expect(isThin(region([]))).toBe(true);
    expect(isThin(region([], words(50)))).toBe(false);
    expect(isThin(region([village("a", "Qısa.")]))).toBe(false);
  });
});

describe("JSON-LD", () => {
  it("cannot close its script tag", () => {
    const out = serializeJsonLd(articleJsonLd(article));
    expect(out).not.toContain("<");
    expect(JSON.parse(out).headline).toBe(article.title);
  });
  it("names an author only when there is one", () => {
    expect(articleJsonLd(article)).not.toHaveProperty("author");
    expect(articleJsonLd({ ...article, author: "Ad" }).author).toEqual({ "@type": "Person", name: "Ad" });
  });
  it("starts every breadcrumb trail at the home page", () => {
    const items = breadcrumbJsonLd([["X", "/x/"]]).itemListElement as { position: number; item: string }[];
    expect(items.map((i) => [i.position, i.item])).toEqual([[1, `${siteUrl()}/`], [2, `${siteUrl()}/x/`]]);
  });
});

describe("llmsText", () => {
  it("lists real pages and leaves thin ones out", () => {
    const out = llmsText({ articles: [article], people: [], regions: [region([village("bos", "Qısa."), village("dolu", words(60))])] });
    expect(out).toContain(`${siteUrl()}/meqaleler/a/`);
    expect(out).toContain("/mahallar/r/dolu/");
    expect(out).not.toContain("/mahallar/r/bos/");
    expect(out).not.toContain("## Şəxsiyyətlər\n");
  });
});
