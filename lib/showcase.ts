import type { Region } from "./types";

export type ShowcaseRegion = { slug: string; name: string; note: string };

/** One entry per region name (the old site lists Dərəçiçək twice); the note is the village count, or the summary when none are listed yet. */
export function showcaseRegions(regions: Region[]): ShowcaseRegion[] {
  const seen = new Set<string>();
  return regions.flatMap((r) => {
    if (seen.has(r.name)) return [];
    seen.add(r.name);
    return [{ slug: r.slug, name: r.name, note: r.settlements.length ? `${r.settlements.length} kənd` : r.summary }];
  });
}
