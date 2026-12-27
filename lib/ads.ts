import { CTA, isGroup, NAV } from "./nav";

/** Every page but the home page. Those with many addresses, such as the articles, share one id and so their ads. */
const PAGES = [
  ...NAV.flatMap((i) => (isGroup(i) ? i.children : i)), CTA,
  { label: "Foto mənbələri", href: "/foto-menbeleri/" },
  { label: "Məxfilik", href: "/mexfilik/" },
  { label: "Bütün məqalələr", href: "meqale" },
  { label: "Bütün şəxsiyyətlərin öz səhifələri", href: "sexsiyyet" },
  { label: "Bütün mahalların öz səhifələri", href: "mahal" },
  { label: "Bütün kəndlərin öz səhifələri", href: "kend" },
];

/** The places of a page: a wide 4:1 one under its cover, a tall 1:2 one in a column on the right. */
export const wideAt = (page: string) => `enli:${page}`;
export const tallAt = (page: string) => `dik:${page}`;

/** The places as the choices of the panel's form. The home page has two wide places, and no column. */
export const AD_PLACE_GROUPS = [
  {
    short: "Enli", group: "Enli reklam (4:1, məsələn 1600×400)",
    pages: [
      { label: "Ana səhifə: bölmələrdən sonra", href: "ana-1" },
      { label: "Ana səhifə: «Son yeniliklər»dən əvvəl", href: "ana-2" },
      ...PAGES.map((p) => ({ label: p.label, href: wideAt(p.href) })),
    ],
  },
  { short: "Dik", group: "Dik reklam, sağ sütunda (1:2, məsələn 600×1200)", pages: PAGES.map((p) => ({ label: p.label, href: tallAt(p.href) })) },
];

const KEYS = new Set(AD_PLACE_GROUPS.flatMap((g) => g.pages.map((p) => p.href)));
export const isAdPlace = (key: string) => KEYS.has(key);

/** "Enli: Tariximiz, Əlaqə · Dik: 12 yer" */
export const placesText = (places: string[]) => AD_PLACE_GROUPS.flatMap((g) => {
  const chosen = g.pages.filter((p) => places.includes(p.href));
  if (!chosen.length) return [];
  return `${g.short}: ${chosen.length === g.pages.length ? "bütün səhifələr" : chosen.length > 3 ? `${chosen.length} yer` : chosen.map((p) => p.label).join(", ")}`;
}).join(" · ");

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
