import type { MetadataRoute } from "next";
import { getArticles, getPeople, getRegions } from "@/lib/content";
import { CTA, NAV, isGroup } from "@/lib/nav";
import { siteUrl } from "@/lib/site";

/** Every public page. Refreshed together with the site after an admin edit. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, people, regions] = await Promise.all([getArticles(), getPeople(), getRegions()]);
  const menu = NAV.flatMap((i) => (isGroup(i) ? i.children : [i])).map((l) => l.href);
  const paths = new Set([
    "/", ...menu, CTA.href, "/foto-menbeleri/",
    ...articles.map((a) => `/meqaleler/${a.slug}/`),
    ...people.map((p) => `/sexsiyyetler/${p.slug}/`),
    ...regions.flatMap((r) => [`/mahallar/${r.slug}/`, ...r.settlements.map((s) => `/mahallar/${r.slug}/${s.slug}/`)]),
  ]);
  return [...paths].map((p) => ({ url: siteUrl() + p }));
}
