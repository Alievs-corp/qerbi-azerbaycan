/**
 * One-time (re-runnable) import of qerbiazerbaycan.az into content/*.json and public/media/.
 * Usage: npm run scrape
 */
import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fixLookalikes } from "../../lib/latin";
import { azSlug, uniqueSlug } from "../../lib/slug";
import type { Article, Category, Person, Region, Settlement, StaticPage } from "../../lib/types";
import {
  parseArticleDetail, parseArticleList, parsePeopleList, parsePersonDetail,
  parseRegionDetail, parseRegionList, parseSettlementDetail, parseStaticPage, toIsoDate,
} from "./parse";

const BASE = "https://qerbiazerbaycan.az";
const UA = "Mozilla/5.0 (compatible; site-migration)";
const OUT = path.resolve("content");
const MEDIA = path.resolve("public/media");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function get(url: string): Promise<string> {
  await sleep(300);
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return fixLookalikes(await res.text());
}

/** Download /uploads/... to public/media/<file>; returns /media/<file> or undefined on failure. */
async function media(src: string | undefined): Promise<string | undefined> {
  if (!src) return undefined;
  const url = new URL(src, BASE);
  const file = path.basename(url.pathname);
  const dest = path.join(MEDIA, file);
  if (!existsSync(dest)) {
    await sleep(300);
    const res = await fetch(url, { headers: { "user-agent": UA } });
    if (!res.ok) { console.warn(`  image ${res.status}: ${url}`); return undefined; }
    await writeFile(dest, Buffer.from(await res.arrayBuffer()));
  }
  return `/media/${file}`;
}

const json = (file: string, data: unknown) => writeFile(path.join(OUT, file), JSON.stringify(data, null, 2) + "\n");

async function articles(): Promise<Article[]> {
  const lists: { page: string; cat: Category }[] = [
    { page: "/pages/tarix.php", cat: "tarix" },
    { page: "/pages/medeni-irs.php", cat: "medeni-irs" },
    { page: "/", cat: "tarix" },
  ];
  // title → { urls, categories, list date, list image }
  const byTitle = new Map<string, { urls: string[]; cats: Set<Category>; date?: string; image?: string; fromHomeOnly: boolean }>();
  for (const { page, cat } of lists) {
    const pageUrl = new URL(page, BASE);
    for (const item of parseArticleList(await get(pageUrl.href))) {
      const e = byTitle.get(item.title) ?? { urls: [], cats: new Set<Category>(), fromHomeOnly: true };
      e.urls.push(new URL(item.url, pageUrl).href);
      if (page !== "/") { e.cats.add(cat); e.fromHomeOnly = false; }
      e.date ??= item.date;
      e.image ??= item.image;
      byTitle.set(item.title, e);
    }
  }
  const taken = new Set<string>();
  const out: Article[] = [];
  for (const [title, e] of byTitle) {
    if (e.fromHomeOnly) e.cats.add("tarix");
    // Prefer news-detail pages: they carry the author signature.
    const url = e.urls.find((u) => u.includes("news-detail")) ?? e.urls[0];
    console.log(`article: ${title}`);
    const d = parseArticleDetail(await get(url));
    out.push({
      slug: uniqueSlug(azSlug(title), taken),
      title: d.title || title,
      date: d.date || (e.date && toIsoDate(e.date)) || "",
      categories: [...e.cats],
      image: await media(d.image ?? e.image),
      body: d.body,
      author: d.author,
      sourceUrl: url,
    });
  }
  return out;
}

/** The old site has an article headline where this person's name belongs. */
const PERSON_NAMES: Record<string, string> = {
  "Dövlət idarəçiliyindən repressiya qurbanlığına: Maqsud Məmmədovun ömür yolu": "Maqsud Məmmədov",
};

async function people(): Promise<Person[]> {
  const listUrl = `${BASE}/pages/sexsiyyetler.php`;
  const taken = new Set<string>();
  const out: Person[] = [];
  for (const item of parsePeopleList(await get(listUrl))) {
    const url = new URL(item.url, listUrl).href;
    console.log(`person: ${item.name}`);
    const d = parsePersonDetail(await get(url));
    const name = PERSON_NAMES[d.name || item.name] ?? (d.name || item.name);
    out.push({
      slug: uniqueSlug(azSlug(name), taken),
      name,
      years: d.years,
      image: await media(d.image ?? item.image),
      excerpt: item.excerpt,
      body: d.body,
      sourceUrl: url,
    });
  }
  return out;
}

async function regions(): Promise<Region[]> {
  const listUrl = `${BASE}/pages/mahallar.php`;
  const taken = new Set<string>();
  const out: Region[] = [];
  for (const r of parseRegionList(await get(listUrl))) {
    const url = new URL(r.url, listUrl).href;
    console.log(`region: ${r.name}`);
    const d = parseRegionDetail(await get(url));
    // The old site lists the village Dərəçiçək as a second mahal; it belongs inside the first one.
    const mahal = out.find((o) => o.name === r.name);
    if (mahal && !d.settlements.length) {
      const slug = uniqueSlug(azSlug(r.name), new Set(mahal.settlements.map((s) => s.slug)));
      mahal.settlements.push({ slug, name: r.name, summary: r.summary, body: [{ type: "p", text: r.summary }], sourceUrl: url });
      continue;
    }
    const sTaken = new Set<string>();
    const settlements: Settlement[] = [];
    for (const s of d.settlements) {
      const sUrl = new URL(s.url, url).href;
      const sd = parseSettlementDetail(await get(sUrl));
      settlements.push({ slug: uniqueSlug(azSlug(s.name), sTaken), name: s.name, summary: s.summary, body: sd.body, status: sd.status, sourceUrl: sUrl });
    }
    out.push({ slug: uniqueSlug(azSlug(r.name), taken), name: r.name, summary: r.summary, source: d.source, settlements, sourceUrl: url });
  }
  return out;
}

const STATIC: Record<string, string> = {
  "layihe-haqqinda": "/pages/layihe-haqqinda.php",
  haqqimizda: "/pages/haqqimizda.php",
  menbeler: "/pages/menbeler.php",
  elaqe: "/pages/elaqe.php",
  xeriteler: "/pages/xeriteler.php",
  senedler: "/pages/senedler.php",
  arasdirmalar: "/pages/arasdirmalar.php",
  "foto-video": "/pages/foto-video.php",
  xatireler: "/pages/xatireler.php",
  "material-gonder": "/material-gonder.php",
};

async function staticPages() {
  for (const [slug, p] of Object.entries(STATIC)) {
    console.log(`page: ${slug}`);
    const page: StaticPage = { slug, ...parseStaticPage(await get(BASE + p)) };
    await json(`pages/${slug}.json`, page);
  }
}

async function main() {
  await mkdir(path.join(OUT, "pages"), { recursive: true });
  await mkdir(MEDIA, { recursive: true });
  await staticPages();
  await json("articles.json", await articles());
  await json("people.json", await people());
  await json("regions.json", await regions());
  console.log("done");
}

main().catch((e) => { console.error(e); process.exit(1); });
