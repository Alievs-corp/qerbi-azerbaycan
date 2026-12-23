import { DESCRIPTIONS, PUBLIC_PAGES, SITE_DESCRIPTION, SITE_NAME, isThin } from "./seo";
import { siteUrl } from "./site";
import type { Article, Person, Region } from "./types";

/** The /llms.txt text: the fixed pages and whatever the database holds, leaving out pages kept from search engines. */
export function llmsText({ articles, people, regions }: { articles: Article[]; people: Person[]; regions: Region[] }): string {
  const link = (label: string, path: string, note?: string) => `- [${label.replace(/[[\]]/g, "")}](${siteUrl()}${path})${note ? `: ${note}` : ""}`;
  const places = regions.flatMap((r) => [
    ...(isThin(r) ? [] : [link(`${r.name} mahalı`, `/mahallar/${r.slug}/`)]),
    ...r.settlements.filter((s) => !isThin(s)).map((s) => link(`${s.name} kəndi (${r.name} mahalı)`, `/mahallar/${r.slug}/${s.slug}/`)),
  ]);
  const sections: [string, string[]][] = [
    ["Səhifələr", PUBLIC_PAGES.map((p) => link(p.label, p.href, DESCRIPTIONS[p.href]))],
    ["Məqalələr", articles.map((a) => link(a.title, `/meqaleler/${a.slug}/`, a.date))],
    ["Şəxsiyyətlər", people.map((p) => link(p.name, `/sexsiyyetler/${p.slug}/`, p.years))],
    ["Mahallar və kəndlər", places],
  ];
  const body = sections.filter(([, lines]) => lines.length).map(([title, lines]) => `## ${title}\n\n${lines.join("\n")}`);
  return [`# ${SITE_NAME}`, `> ${SITE_DESCRIPTION}`, ...body].join("\n\n") + "\n";
}
