import { describe, expect, it } from "vitest";
import { azIncludes, azSlug, uniqueSlug } from "@/lib/slug";

describe("azSlug", () => {
  it("transliterates capital İ to plain i (old site produced i-revan)", () => {
    expect(azSlug("İrəvan xanlığı")).toBe("irevan-xanligi");
  });
  it("handles ş, ü, ı and multiple words", () => {
    expect(azSlug("Şeyxülislam Fazil İrəvani")).toBe("seyxulislam-fazil-irevani");
  });
  it("keeps a hyphenated name as one slug", () => {
    expect(azSlug("Dərəkənd-Parçenis")).toBe("derekend-parcenis");
  });
  it("handles ö, ç, ə", () => {
    expect(azSlug("Göyçə")).toBe("goyce");
  });
  it("drops punctuation and quotes", () => {
    expect(azSlug("Tahir Talıblı: “Mən də çox əminəm” MÜSAHİBƏ")).toBe("tahir-talibli-men-de-cox-eminem-musahibe");
  });
});

describe("uniqueSlug", () => {
  it("appends -2 when the slug is taken and records it", () => {
    const taken = new Set(["agkilse"]);
    expect(uniqueSlug("agkilse", taken)).toBe("agkilse-2");
    expect(uniqueSlug("agkilse", taken)).toBe("agkilse-3");
    expect(taken.has("agkilse-2")).toBe(true);
  });
  it("returns the base slug when free and records it", () => {
    const taken = new Set<string>();
    expect(uniqueSlug("goyce", taken)).toBe("goyce");
    expect(taken.has("goyce")).toBe(true);
  });
});

describe("azIncludes", () => {
  it("finds a name however its i letters are typed", () => {
    for (const q of ["İğdır", "IĞDIR", "iğdır", "igdir", ""]) expect(azIncludes("İğdır mahalı", q), q).toBe(true);
    expect(azIncludes("Işıq", "ışıq")).toBe(true);
    expect(azIncludes("Göyçə", "abaran")).toBe(false);
  });
});
