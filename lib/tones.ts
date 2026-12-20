// Each part of the site has its own colour, so the pages are not all green.
export const TONES = ["nar", "gol", "zeferan", "firuze", "gavali"] as const;
export type Tone = (typeof TONES)[number];

/** Section colours: history = pomegranate, regions = lake blue, people = saffron, heritage = turquoise, archive = plum. */
export const SECTION_TONE: Record<string, Tone> = {
  "/tariximiz/": "nar",
  "/mahallar/": "gol",
  "/sexsiyyetler/": "zeferan",
  "/medeni-irs/": "firuze",
  "/xeriteler/": "gavali",
  "/senedler/": "gavali",
  "/arasdirmalar/": "gavali",
  "/foto-video/": "gavali",
  "/xatireler/": "gavali",
};

export const CATEGORY_TONE: Record<string, Tone> = { tarix: "nar", "medeni-irs": "firuze" };
