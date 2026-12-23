import type { Block } from "./types";

/**
 * Plain-text editing for article bodies. A blank line starts a new block; "## " and "### " start headings;
 * a group of lines that all start with "- " is a list. A paragraph that itself starts with "-", "#" or "\"
 * is written with a leading backslash so it stays a paragraph.
 */
export function textToBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of text.replace(/\r\n?/g, "\n").split(/\n[ \t]*\n/)) {
    const lines = chunk.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    if (lines.every((l) => l.startsWith("- "))) {
      for (const l of lines) blocks.push({ type: "li", text: l.slice(2).trim() });
      continue;
    }
    const t = lines.join(" ");
    if (t.startsWith("### ")) blocks.push({ type: "h3", text: t.slice(4).trim() });
    else if (t.startsWith("## ")) blocks.push({ type: "h2", text: t.slice(3).trim() });
    else blocks.push({ type: "p", text: t.startsWith("\\") ? t.slice(1) : t });
  }
  return blocks;
}

export function blocksToText(blocks: Block[]): string {
  return blocks
    .map((b, i) => {
      const sep = i === 0 ? "" : blocks[i - 1].type === "li" && b.type === "li" ? "\n" : "\n\n";
      const line =
        b.type === "h2" ? `## ${b.text}` :
        b.type === "h3" ? `### ${b.text}` :
        b.type === "li" ? `- ${b.text}` :
        /^[-#\\]/.test(b.text) ? `\\${b.text}` : b.text;
      return sep + line;
    })
    .join("");
}
