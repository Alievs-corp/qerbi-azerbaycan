import { describe, expect, it } from "vitest";
import articles from "@/content/articles.json";
import people from "@/content/people.json";
import { fixLookalikes } from "@/lib/latin";
import { azSlug } from "@/lib/slug";

describe("fixLookalikes", () => {
  it("turns look-alike Cyrillic letters in Latin words into Latin ones", () => {
    expect(fixLookalikes("Hacı S\u00fcl\u0435yman")).toBe("Hacı Süleyman");
    expect(azSlug(fixLookalikes("Hacı S\u00fcl\u0435yman"))).toBe("haci-suleyman");
    expect(fixLookalikes("\u041e, b.\u0435.ə.")).toBe("O, b.e.ə.");
  });

  it("leaves Russian words alone", () => {
    for (const s of ["Горе от ума", "оп.1/194, док.416", "Эриванский вестник", "присоединения к Российской"]) expect(fixLookalikes(s)).toBe(s);
  });

  it("finds nothing left to repair in the content", () => {
    for (const x of [...people, ...articles]) expect(fixLookalikes(JSON.stringify(x))).toBe(JSON.stringify(x));
  });
});
