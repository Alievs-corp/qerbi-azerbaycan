import type { Block } from "./types";

/**
 * Plain-text editing for article bodies. A blank line starts a new block; "## " and "### " start headings;
 * a group of lines that all start with "- " is a list; a line "![caption](address)" is a photo. A paragraph that itself
 * starts with "-", "#" or "\", or looks like a photo line, is written with a leading backslash so it stays a paragraph.
 */
const IMAGE_LINE = /^!\[(.*)\]\((\S+)\)$/;
const IMAGE_LINES = /^[ \t]*(!\[.*\]\(\S+\))[ \t]*$/gm;

export function textToBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of text.replace(/\r\n?/g, "\n").replace(IMAGE_LINES, "\n$1\n").split(/\n[ \t]*\n/)) {
    const lines = chunk.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((l) => l.startsWith("- "))) {
      for (const l of lines) blocks.push({ type: "li", text: l.slice(2).trim() });
      continue;
    }
    const t = lines.join(" ");
    const img = IMAGE_LINE.exec(t);
    if (img) {
      blocks.push({ type: "img", src: img[2], text: img[1].trim() });
      continue;
    }
    if (t.startsWith("### ")) blocks.push({ type: "h3", text: t.slice(4).trim() });
    else if (t.startsWith("## ")) blocks.push({ type: "h2", text: t.slice(3).trim() });
    else blocks.push({ type: "p", text: t.startsWith("\\") ? t.slice(1) : t });
  }
  return blocks;
}

const imageLine = (src: string, caption = "") => `![${caption}](${src})`;

/** Puts a photo line into the text at `at`, set apart by blank lines. `caret` is where its caption goes. */
export function insertImage(text: string, at: number, src: string): { text: string; caret: number } {
  const before = text.slice(0, at).trimEnd();
  const after = text.slice(at).trimStart();
  const head = before ? `${before}\n\n` : "";
  return { text: head + imageLine(src) + (after ? `\n\n${after}` : ""), caret: head.length + 2 };
}

export function blocksToText(blocks: Block[]): string {
  return blocks
    .map((b, i) => {
      const sep = i === 0 ? "" : blocks[i - 1].type === "li" && b.type === "li" ? "\n" : "\n\n";
      const line =
        b.type === "h2" ? `## ${b.text}` :
        b.type === "h3" ? `### ${b.text}` :
        b.type === "li" ? `- ${b.text}` :
        b.type === "img" ? imageLine(b.src, b.text) :
        /^[-#\\]/.test(b.text) || IMAGE_LINE.test(b.text) ? `\\${b.text}` : b.text;
      return sep + line;
    })
    .join("");
}
