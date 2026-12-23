import type { Region } from "./types";

export type ShowcaseRegion = { slug: string; name: string; note: string; image: string };

/** A landscape from each region's own area, shown until a photo is set in the admin. Credits are in content/credits.json. */
export const REGION_PHOTOS: Record<string, string> = {
  abaran: "/media/landscapes/mahallar/abaran.jpg", // Abaran su anbarı, Ələyəz
  derecicek: "/media/landscapes/mahallar/derecicek.jpg", // Dərəçiçək meşələri
  "derekend-parcenis": "/media/landscapes/mahallar/derekend-parcenis.jpg", // Araz vadisi, Tuzluca
  gernibasar: "/media/landscapes/mahallar/gernibasar.jpg", // Gərni çayı dərəsi
  goyce: "/media/landscapes/goyce.jpg",
  korpubasar: "/media/landscapes/mahallar/korpubasar.jpg", // Abaran çayı
  qirxbulaq: "/media/landscapes/mahallar/qirxbulaq.jpg", // Hatis dağı
  "seyidli-agsaqqalli": "/media/landscapes/mahallar/seyidli-agsaqqalli.jpg", // Abaran çayı dərəsi
  seedli: "/media/landscapes/mahallar/seedli.jpg", // Araz çayı
  serdarabad: "/media/landscapes/mahallar/serdarabad.jpg", // Sərdarabad düzü
  serur: "/media/landscapes/mahallar/serur.jpg", // Naxçıvan–Şərur yolu
  surmeli: "/media/landscapes/mahallar/surmeli.jpg", // İğdır ovası, Ağrı dağı
  talin: "/media/landscapes/mahallar/talin.jpg", // Artəni dağı
  vedibasar: "/media/landscapes/mahallar/vedibasar.jpg", // Vedi çayı
  zengibasar: "/media/landscapes/mahallar/zengibasar.jpg", // Ağrı düzü
};
const FALLBACK = "/media/landscapes/hero-1.jpg";

/** One entry per region name (the old site lists Dərəçiçək twice); the note is the village count, or the summary when none are listed yet. */
export function showcaseRegions(regions: Region[]): ShowcaseRegion[] {
  const seen = new Set<string>();
  return regions.flatMap((r) => {
    if (seen.has(r.name)) return [];
    seen.add(r.name);
    return [{
      slug: r.slug, name: r.name, note: r.settlements.length ? `${r.settlements.length} kənd` : r.summary,
      image: r.image ?? REGION_PHOTOS[r.slug] ?? FALLBACK,
    }];
  });
}
