import articlesJson from "@/content/articles.json";
import peopleJson from "@/content/people.json";
import regionsJson from "@/content/regions.json";
import creditsJson from "@/content/credits.json";
import timelineJson from "@/content/timeline.json";
import arasdirmalar from "@/content/pages/arasdirmalar.json";
import elaqe from "@/content/pages/elaqe.json";
import fotoVideo from "@/content/pages/foto-video.json";
import haqqimizda from "@/content/pages/haqqimizda.json";
import layiheHaqqinda from "@/content/pages/layihe-haqqinda.json";
import materialGonder from "@/content/pages/material-gonder.json";
import menbeler from "@/content/pages/menbeler.json";
import senedler from "@/content/pages/senedler.json";
import xatireler from "@/content/pages/xatireler.json";
import xeriteler from "@/content/pages/xeriteler.json";
import type { Article, Category, Credit, Person, Region, Settlement, StaticPage } from "./types";

export type TimelinePoint = { year: string; label: string; articleSlug: string };

const articles = articlesJson as Article[];
const people = peopleJson as Person[];
const regions = [...(regionsJson as Region[])].sort((a, b) => a.name.localeCompare(b.name, "az"));

const PAGES = {
  arasdirmalar, elaqe, "foto-video": fotoVideo, haqqimizda, "layihe-haqqinda": layiheHaqqinda,
  "material-gonder": materialGonder, menbeler, senedler, xatireler, xeriteler,
} as Record<string, StaticPage>;
export type PageSlug = keyof typeof PAGES;

const byDateDesc = (a: Article, b: Article) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "az");

export function getArticles(category?: Category): Article[] {
  return articles.filter((a) => !category || a.categories.includes(category)).sort(byDateDesc);
}
export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
export const getLatestArticles = (n: number) => getArticles().slice(0, n);

export const getPeople = (): Person[] => people;
export const getPerson = (slug: string) => people.find((p) => p.slug === slug);

export const getRegions = (): Region[] => regions;
export const getRegion = (slug: string) => regions.find((r) => r.slug === slug);
export const getSettlement = (regionSlug: string, slug: string): Settlement | undefined =>
  getRegion(regionSlug)?.settlements.find((s) => s.slug === slug);

// Old-site chrome that the static-page scraper picked up as text.
const NOISE = new Set(["Ana səhifəyə qayıt", "Tariximiz · Yaddaşımız · İrsimiz"]);

export function getPage(slug: string): StaticPage {
  const page = PAGES[slug];
  if (!page) throw new Error(`Unknown page: ${slug}`);
  return { ...page, blocks: page.blocks.filter((b) => !NOISE.has(b.text)) };
}

export const getCredits = (): Credit[] => creditsJson as Credit[];
export const getTimeline = (): TimelinePoint[] => timelineJson as TimelinePoint[];
