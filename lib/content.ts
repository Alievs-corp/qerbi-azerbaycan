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
import { cache } from "react";
import { type ContactInfo, contactInfo, DEFAULT_CONTACT } from "./contact";
import { prisma } from "./db";
import type { Article as ArticleRow, Person as PersonRow, Region as RegionRow, Settlement as SettlementRow } from "./generated/prisma/client";
import type { AdPlace } from "./ads";
import { bakuDay } from "./visits";
import type { AdView, Article, Block, Category, Credit, Person, Photo, Region, Settlement, StaticPage, Video } from "./types";

export type TimelinePoint = { year: string; label: string; /** missing when the article is hidden or deleted */ articleSlug?: string };

// ---- row → public type mappers ----
const iso = (d: Date) => d.toISOString().slice(0, 10);
const opt = <T,>(v: T | null) => v ?? undefined;

const toArticle = (r: ArticleRow): Article => ({
  slug: r.slug, title: r.title, date: iso(r.date), categories: r.categories as Category[],
  image: opt(r.image), images: r.images, videos: r.videos, body: r.body as Block[], author: opt(r.author), views: r.views, sourceUrl: r.sourceUrl ?? "",
});
const toPerson = (r: PersonRow): Person => ({
  slug: r.slug, name: r.name, years: opt(r.years), image: opt(r.image), excerpt: opt(r.excerpt), videos: r.videos,
  body: r.body as Block[], sourceUrl: r.sourceUrl ?? "",
});
const toSettlement = (r: SettlementRow): Settlement => ({
  slug: r.slug, name: r.name, summary: r.summary, body: r.body as Block[], status: opt(r.status), videos: r.videos, image: opt(r.image), sourceUrl: r.sourceUrl ?? "",
});
const toRegion = (r: RegionRow & { settlements: SettlementRow[] }): Region => ({
  slug: r.slug, name: r.name, summary: r.summary, source: opt(r.source), videos: r.videos, image: opt(r.image),
  settlements: r.settlements.map(toSettlement), sourceUrl: "",
});

// ---- articles ----
export async function getArticles(category?: Category): Promise<Article[]> {
  const rows = await prisma.article.findMany({
    where: { published: true, ...(category ? { categories: { has: category } } : {}) },
    orderBy: [{ date: "desc" }, { title: "asc" }],
  });
  return rows.map(toArticle);
}
export async function getArticle(slug: string): Promise<Article | undefined> {
  const r = await prisma.article.findFirst({ where: { slug, published: true } });
  return r ? toArticle(r) : undefined;
}
export async function getLatestArticles(n: number): Promise<Article[]> {
  return (await getArticles()).slice(0, n);
}

// ---- people ----
export async function getPeople(): Promise<Person[]> {
  return (await prisma.person.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] })).map(toPerson);
}
export async function getPerson(slug: string): Promise<Person | undefined> {
  const r = await prisma.person.findUnique({ where: { slug } });
  return r ? toPerson(r) : undefined;
}

// ---- regions ----
const withSettlements = { settlements: { orderBy: [{ sortOrder: "asc" as const }, { id: "asc" as const }] } };

export async function getRegions(): Promise<Region[]> {
  const rows = await prisma.region.findMany({ include: withSettlements });
  return rows.map(toRegion).sort((a, b) => a.name.localeCompare(b.name, "az"));
}
export async function getRegion(slug: string): Promise<Region | undefined> {
  const r = await prisma.region.findUnique({ where: { slug }, include: withSettlements });
  return r ? toRegion(r) : undefined;
}
export async function getSettlement(regionSlug: string, slug: string): Promise<Settlement | undefined> {
  const r = await prisma.settlement.findFirst({ where: { slug, region: { slug: regionSlug } } });
  return r ? toSettlement(r) : undefined;
}

// ---- videos ----
/** Newest first; all of them, or those chosen for a page, or the first `n` of those. */
export async function getVideos(page?: string, n?: number): Promise<Video[]> {
  const rows = await prisma.video.findMany({ where: page ? { pages: { has: page } } : undefined, orderBy: { id: "desc" }, take: n });
  return rows.map((r) => ({
    id: r.id, youtubeId: opt(r.youtubeId), src: r.fileId ? `/videos/${r.fileId}/` : undefined, poster: opt(r.poster),
    title: r.title, description: opt(r.description), place: opt(r.place),
  }));
}

// ---- photos ----
/** Newest first. */
export async function getPhotos(): Promise<Photo[]> {
  const rows = await prisma.photo.findMany({ orderBy: { id: "desc" } });
  return rows.map((r) => ({ id: r.id, image: r.image, title: r.title, description: opt(r.description), place: opt(r.place) }));
}

// ---- ads ----
/** One of the ads showing in a place today, picked at random. */
export async function getAd(place: AdPlace): Promise<AdView | undefined> {
  const today = new Date(bakuDay());
  const rows = await prisma.ad.findMany({
    where: {
      active: true, places: { has: place },
      AND: [{ OR: [{ startsOn: null }, { startsOn: { lte: today } }] }, { OR: [{ endsOn: null }, { endsOn: { gte: today } }] }],
    },
  });
  if (!rows.length) return undefined;
  const r = rows[Math.floor(Math.random() * rows.length)];
  return { id: r.id, name: r.name, link: opt(r.link), src: r.fileId ? `/videos/${r.fileId}/` : undefined, poster: opt(r.poster), image: opt(r.image) };
}

// ---- contact details ----
/** Read once per request, however many parts of the page show it. */
export const getContact = cache(async (): Promise<ContactInfo> =>
  contactInfo((await prisma.contact.findUnique({ where: { id: 1 } })) ?? DEFAULT_CONTACT));

// ---- static pages, credits, timeline (still JSON) ----
const PAGES = {
  arasdirmalar, elaqe, "foto-video": fotoVideo, haqqimizda, "layihe-haqqinda": layiheHaqqinda,
  "material-gonder": materialGonder, menbeler, senedler, xatireler, xeriteler,
} as Record<string, StaticPage>;

// Old-site chrome that the static-page scraper picked up as text.
const NOISE = new Set(["Ana səhifəyə qayıt", "Tariximiz · Yaddaşımız · İrsimiz"]);

export function getPage(slug: string): StaticPage {
  const page = PAGES[slug];
  if (!page) throw new Error(`Unknown page: ${slug}`);
  return { ...page, blocks: page.blocks.filter((b) => !NOISE.has(b.text)) };
}

export const getCredits = (): Credit[] => creditsJson as Credit[];
export async function getTimeline(): Promise<TimelinePoint[]> {
  const points = timelineJson as TimelinePoint[];
  const live = await prisma.article.findMany({ where: { published: true, slug: { in: points.flatMap((p) => p.articleSlug ?? []) } }, select: { slug: true } });
  const slugs = new Set(live.map((a) => a.slug));
  return points.map((p) => (p.articleSlug && slugs.has(p.articleSlug) ? p : { ...p, articleSlug: undefined }));
}
