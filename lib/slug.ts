const MAP: Record<string, string> = {
  ə: "e", Ə: "e", ı: "i", I: "i", İ: "i", ğ: "g", Ğ: "g", ş: "s", Ş: "s",
  ç: "c", Ç: "c", ö: "o", Ö: "o", ü: "u", Ü: "u",
};

/** URL slug for Azerbaijani text: transliterates per character, so İ never becomes "i̇" (the old site's "i-revan" bug). */
export function azSlug(s: string): string {
  return Array.from(s, (ch) => MAP[ch] ?? ch)
    .join("")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Whether `text` contains `query`, ignoring case and Azerbaijani letters (IĞDIR, iğdır and igdir all find İğdır). An empty query matches all. */
export const azIncludes = (text: string, query: string): boolean => azSlug(text).includes(azSlug(query));

/** Returns base, or base-2, base-3… if already taken; records the result in `taken`. */
export function uniqueSlug(base: string, taken: Set<string>): string {
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  taken.add(slug);
  return slug;
}
