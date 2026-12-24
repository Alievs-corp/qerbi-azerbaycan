import { parse, type HTMLElement, NodeType, type Node } from "node-html-parser";
import type { Block, StaticPage, TextBlock } from "../../lib/types";

const DATE_RE = /(\d{2})\.(\d{2})\.(\d{4})/;

/** Collapse whitespace, decode entities (node-html-parser's .text does that). */
const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const text = (el: HTMLElement | null | undefined) => (el ? clean(el.text) : "");
const root = (html: string) => parse(html, { comment: false });

/** 10.12.2026 → 2026-12-10 */
export function toIsoDate(s: string): string | undefined {
  const m = s.match(DATE_RE);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : undefined;
}

/** Split an element's mixed text/<br> content into paragraphs. */
function paragraphs(el: HTMLElement | null): Block[] {
  if (!el) return [];
  const chunks: string[] = [""];
  const walk = (n: Node) => {
    if (n.nodeType === NodeType.TEXT_NODE) chunks[chunks.length - 1] += (n as HTMLElement).text;
    else if (n.nodeType === NodeType.ELEMENT_NODE) {
      const e = n as HTMLElement;
      const tag = e.rawTagName?.toLowerCase();
      if (tag === "br" || tag === "p" || tag === "div") chunks.push("");
      e.childNodes.forEach(walk);
      if (tag === "p" || tag === "div") chunks.push("");
    }
  };
  el.childNodes.forEach(walk);
  return chunks.map(clean).filter((t) => t && !t.startsWith("Baxış sayı")).map((t) => ({ type: "p", text: t }));
}

/** Trailing short lines after the last long paragraph are the author signature. */
function splitAuthor(body: Block[]): { body: Block[]; author?: string } {
  let i = body.length;
  // A signature line is short and never ends a sentence ("Nazim Mustafa," / "Cəlal Allahverdiyev").
  while (i > 0 && body.length - i < 2 && body[i - 1].text.length < 80 && !/[.!?…]$/.test(body[i - 1].text)) i--;
  if (i === body.length || i === 0 || body[i - 1].text.length < 120) return { body };
  return { body: body.slice(0, i), author: body.slice(i).map((b) => b.text).join(" ").replace(/,\s*,/g, ",") };
}

export function parseArticleList(html: string): { title: string; url: string; date?: string; image?: string }[] {
  const doc = root(html);
  return doc.querySelectorAll("main article, .news-card").filter((a, i, all) => all.indexOf(a) === i).flatMap((card) => {
    const link = card.querySelector("a[href]");
    const title = text(card.querySelector("h2, h3")) || card.querySelector("img")?.getAttribute("alt") || "";
    if (!link || !title) return [];
    const dateMatch = text(card).match(DATE_RE);
    return [{
      title: clean(title),
      url: link.getAttribute("href")!,
      date: dateMatch?.[0],
      image: card.querySelector("img")?.getAttribute("src") || undefined,
    }];
  });
}

export function parseArticleDetail(html: string): { title: string; date: string; image?: string; body: Block[]; author?: string } {
  const doc = root(html);
  const main = doc.querySelector("main")!;
  const title = text(main.querySelector("h1"));
  const meta = text(main.querySelector(".article-meta, .date"));
  const image = main.querySelector("img.article-image")?.getAttribute("src") || undefined;
  const { body, author } = splitAuthor(paragraphs(main.querySelector(".article-body")));
  return { title, date: toIsoDate(meta) ?? "", image, body, author };
}

export function parsePeopleList(html: string): { name: string; url: string; excerpt?: string; image?: string }[] {
  return root(html).querySelectorAll("article.person-card").flatMap((card) => {
    const name = text(card.querySelector("h2"));
    const url = card.querySelector("a[href]")?.getAttribute("href");
    if (!name || !url) return [];
    const excerpt = text(card.querySelector("p")) || undefined;
    return [{ name, url, excerpt, image: card.querySelector("img")?.getAttribute("src") || undefined }];
  });
}

export function parsePersonDetail(html: string): { name: string; years?: string; image?: string; body: Block[] } {
  const art = root(html).querySelector("article.person-article")!;
  const years = text(art.querySelector(".article-years")) || undefined;
  let body = paragraphs(art.querySelector(".article-body"));
  // Some biographies were entered in the "Mənbə və istinad" box instead of the body.
  const source = paragraphs(art.querySelector(".article-source p"));
  if (!body.length) body = source;
  else if (source.length) body = [...body, { type: "h3", text: "Mənbə və istinad" }, ...source];
  return {
    name: text(art.querySelector("h1")),
    years,
    image: art.querySelector("img")?.getAttribute("src") || undefined,
    body,
  };
}

export function parseRegionList(html: string): { name: string; url: string; summary: string }[] {
  return root(html).querySelectorAll("a.region-card").map((a) => ({
    name: text(a.querySelector("h2")),
    url: a.getAttribute("href")!,
    summary: text(a.querySelector("p")),
  }));
}

export function parseRegionDetail(html: string): { source?: string; settlements: { name: string; url: string; summary: string }[] } {
  const doc = root(html);
  const source = text(doc.querySelector(".archive-head .source-note")).replace(/^Mənbə və istinad:\s*/, "") || undefined;
  const settlements = doc.querySelectorAll("a.settlement-card").map((a) => ({
    name: text(a.querySelector("h3")),
    url: a.getAttribute("href")!,
    summary: text(a.querySelector("p")),
  }));
  return { source, settlements };
}

export function parseSettlementDetail(html: string): { body: Block[]; status?: string } {
  const box = root(html).querySelector("section.detail-box");
  const status = text(box?.querySelector(".status-label")).replace(/^Məlumatın statusu:\s*/, "") || undefined;
  return { body: paragraphs(box?.querySelector("p") ?? null), status };
}

const BLOCK_TAGS: Record<string, TextBlock["type"]> = { p: "p", h2: "h2", h3: "h3", li: "li" };

export function parseStaticPage(html: string): Omit<StaticPage, "slug"> {
  const doc = root(html);
  // Some old pages (material-gonder.php) have no <main>: use the content container instead of header/footer.
  const main = doc.querySelector("main") ?? doc.querySelector("body > .container") ?? doc.querySelector("body")!;
  const h1 = main.querySelector("h1");
  const eyebrowEl = main.querySelector("small, .eyebrow");
  const eyebrow = eyebrowEl && h1 && main.innerHTML.indexOf(eyebrowEl.outerHTML) < main.innerHTML.indexOf(h1.outerHTML)
    ? text(eyebrowEl) : undefined;
  const blocks: Block[] = [];
  const walk = (el: HTMLElement) => {
    for (const child of el.childNodes) {
      if (child.nodeType !== NodeType.ELEMENT_NODE) continue;
      const e = child as HTMLElement;
      const tag = e.rawTagName?.toLowerCase();
      if (tag === "a" || tag === "form" || tag === "nav" || tag === "script" || tag === "style") continue;
      const type = BLOCK_TAGS[tag];
      if (type) {
        const t = text(e);
        if (t && !t.endsWith("→") && !t.startsWith("←")) blocks.push({ type, text: t });
      } else walk(e);
    }
  };
  walk(main);
  return { eyebrow, title: text(h1), blocks };
}
