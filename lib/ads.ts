/** Where an ad can show. A wide place takes a 4:1 ad, a tall one 1:2. */
export const AD_PLACES = [
  { key: "ana-1", label: "Ana səhifə: bölmələrdən sonra", shape: "wide" },
  { key: "ana-2", label: "Ana səhifə: «Son yeniliklər»dən əvvəl", shape: "wide" },
  { key: "mahallar", label: "Mahallar və kəndlər siyahısı", shape: "tall" },
  { key: "mahal", label: "Bütün mahal səhifələri", shape: "tall" },
  { key: "kend", label: "Bütün kənd səhifələri", shape: "tall" },
] as const;

export type AdPlace = (typeof AD_PLACES)[number]["key"];

export const isAdPlace = (key: string): key is AdPlace => AD_PLACES.some((p) => p.key === key);

/** The places as the choices of the panel's form. */
export const AD_PLACE_GROUPS = ([["wide", "Enli reklam (4:1, məsələn 1600×400)"], ["tall", "Dik reklam (1:2, məsələn 600×1200)"]] as const)
  .map(([shape, group]) => ({ group, pages: AD_PLACES.filter((p) => p.shape === shape).map((p) => ({ label: p.label, href: p.key as string })) }));

export const AD_STATUS = { live: "Saytda görünür", off: "Deaktivdir", soon: "Hələ başlamayıb", over: "Müddəti bitib" } as const;

type Schedule = { active: boolean; startsOn: Date | null; endsOn: Date | null };

/** What an ad is doing on `today`, a day as YYYY-MM-DD. Its first and last day count. */
export function adStatus(ad: Schedule, today: string): keyof typeof AD_STATUS {
  const day = new Date(today);
  if (!ad.active) return "off";
  if (ad.endsOn && ad.endsOn < day) return "over";
  if (ad.startsOn && ad.startsOn > day) return "soon";
  return "live";
}
