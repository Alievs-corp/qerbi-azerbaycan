import { describe, expect, it } from "vitest";
import articles from "@/content/articles.json";
import people from "@/content/people.json";
import { blocksToText, textToBlocks } from "@/lib/blocks";
import type { Block } from "@/lib/types";

const sample = `İrəvan xanlığı 1747-ci ildə yaranıb.

## Mahallar

Xanlıq 15 mahala bölünürdü.

- Göyçə
- Zəngibasar

### Mənbə

Son paraqraf.`;

describe("textToBlocks", () => {
  it("turns blank-line separated text and simple marks into blocks", () => {
    expect(textToBlocks(sample)).toEqual<Block[]>([
      { type: "p", text: "İrəvan xanlığı 1747-ci ildə yaranıb." },
      { type: "h2", text: "Mahallar" },
      { type: "p", text: "Xanlıq 15 mahala bölünürdü." },
      { type: "li", text: "Göyçə" },
      { type: "li", text: "Zəngibasar" },
      { type: "h3", text: "Mənbə" },
      { type: "p", text: "Son paraqraf." },
    ]);
  });
  it("ignores extra blank lines, Windows line ends and surrounding spaces", () => {
    expect(textToBlocks("  Bir  \r\n\r\n\r\n\r\nİki\r\n")).toEqual([{ type: "p", text: "Bir" }, { type: "p", text: "İki" }]);
    expect(textToBlocks("   \n\n ")).toEqual([]);
  });
  it("joins the lines of one paragraph with a space", () => {
    expect(textToBlocks("bir\niki")).toEqual([{ type: "p", text: "bir iki" }]);
  });
  it("keeps a paragraph that merely starts with a dash when it is escaped", () => {
    expect(textToBlocks("\\- Bu, siyahı deyil")).toEqual([{ type: "p", text: "- Bu, siyahı deyil" }]);
  });
});

describe("blocksToText", () => {
  it("is the inverse of textToBlocks", () => {
    expect(blocksToText(textToBlocks(sample))).toBe(sample);
  });
  it("round-trips every imported article and biography unchanged", () => {
    for (const item of [...articles, ...people]) {
      const body = item.body as Block[];
      expect(textToBlocks(blocksToText(body)), item.slug).toEqual(body);
    }
  });
});
