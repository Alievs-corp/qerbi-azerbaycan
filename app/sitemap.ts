import type { MetadataRoute } from "next";
import { getArticles, getPeople, getRegions } from "@/lib/content";
import { PUBLIC_PAGES, isThin } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

/** Every page meant for search engines. Refreshed together with the site after an admin edit. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, people, regions] = await Promise.all([getArticles(), getPeople(), getRegions()]);
  const paths = new Set<string>([
    ...PUBLIC_PAGES.map((p) => p.href),
    ...articles.map((a) => `/meqaleler/${a.slug}/`),
    ...people.map((p) => `/sexsiyyetler/${p.slug}/`),
    ...regions.flatMap((r) => [
      ...(isThin(r) ? [] : [`/mahallar/${r.slug}/`]),
      ...r.settlements.filter((s) => !isThin(s)).map((s) => `/mahallar/${r.slug}/${s.slug}/`),
    ]),
  ]);
  return [...paths].map((p) => ({ url: siteUrl() + p }));
}
