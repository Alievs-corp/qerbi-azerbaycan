import { describe, expect, it } from "vitest";
import articles from "@/content/articles.json";
import people from "@/content/people.json";
import { blocksToText, insertImage, textToBlocks } from "@/lib/blocks";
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

describe("photos inside the text", () => {
  const withPhotos = "Bir.\n\n![Göyçə gölü [1905]](/uploads/a.jpg)\n\n![](https://x.az/b_(1).jpg)\n\nİki.";
  const blocks: Block[] = [
    { type: "p", text: "Bir." },
    { type: "img", src: "/uploads/a.jpg", text: "Göyçə gölü [1905]" },
    { type: "img", src: "https://x.az/b_(1).jpg", text: "" },
    { type: "p", text: "İki." },
  ];
  it("reads a photo line and writes it back", () => {
    expect(textToBlocks(withPhotos)).toEqual(blocks);
    expect(blocksToText(blocks)).toBe(withPhotos);
  });
  it("takes a photo line as its own block without blank lines around it", () => {
    expect(textToBlocks("Bir.\n![](/uploads/a.jpg)\nİki.").map((b) => b.type)).toEqual(["p", "img", "p"]);
  });
  it("keeps a paragraph that only looks like a photo line", () => {
    const p: Block[] = [{ type: "p", text: "![izah](ünvan)" }];
    expect(textToBlocks(blocksToText(p))).toEqual(p);
  });
  it("puts a photo at the cursor, apart from the text, with the cursor on its caption", () => {
    const { text, caret } = insertImage("Bir.\n\nİki.", 4, "/uploads/a.jpg");
    expect(text).toBe("Bir.\n\n![](/uploads/a.jpg)\n\nİki.");
    expect(text.slice(0, caret)).toBe("Bir.\n\n![");
    expect(insertImage("", 0, "/uploads/a.jpg").text).toBe("![](/uploads/a.jpg)");
  });
});
