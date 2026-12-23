// Cyrillic letters that look exactly like Latin ones; they came with text pasted into the old site.
const CYRILLIC = "аеокрсухіАВЕКМНОРСТХІ";
const LATIN = "aeokpcyxiABEKMHOPCTXI";

/**
 * Replaces look-alike Cyrillic letters inside Latin words ("Sülеyman") and standing alone ("О,"), which break search and slugs.
 * Words with any other Cyrillic letter are real Russian and stay as they are.
 */
export function fixLookalikes(s: string): string {
  return s.replace(/\p{L}+/gu, (word, at: number) => {
    const cyrillic = word.match(/\p{Script=Cyrillic}/gu);
    if (!cyrillic || cyrillic.some((ch) => !CYRILLIC.includes(ch))) return word;
    if (cyrillic.length === word.length && word.length > 1) return word;
    // A lone letter before a Russian word is a Russian preposition ("к Российской").
    if (word.length === 1 && /^\s+\p{Script=Cyrillic}{2}/u.test(s.slice(at + 1))) return word;
    return Array.from(word, (ch) => LATIN[CYRILLIC.indexOf(ch)] ?? ch).join("");
  });
}
