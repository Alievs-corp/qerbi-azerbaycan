import { SITE_DESCRIPTION, SITE_NAME } from "./seo";
import { siteUrl } from "./site";
import type { Article, Person } from "./types";

type Data = Record<string, unknown>;

/** `<` is escaped so that text from the database cannot close the script tag. */
export const serializeJsonLd = (data: Data) => JSON.stringify(data).replace(/</g, "\\u003c");

export function JsonLd({ data }: { data: Data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}

const absolute = (path: string) => new URL(path, `${siteUrl()}/`).href;
const organizationId = () => `${siteUrl()}/#organization`;

export function siteJsonLd(): Data {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": organizationId(), name: SITE_NAME, url: absolute("/"), logo: absolute("/apple-icon.png") },
      {
        "@type": "WebSite", "@id": `${siteUrl()}/#website`, name: SITE_NAME, url: absolute("/"),
        description: SITE_DESCRIPTION, inLanguage: "az", publisher: { "@id": organizationId() },
      },
    ],
  };
}

export function articleJsonLd(a: Article): Data {
  const url = absolute(`/meqaleler/${a.slug}/`);
  return {
    "@context": "https://schema.org", "@type": "Article", headline: a.title, datePublished: a.date,
    url, mainEntityOfPage: url, inLanguage: "az", publisher: { "@id": organizationId() },
    ...(a.image ? { image: absolute(a.image) } : {}),
    ...(a.author?.trim() ? { author: { "@type": "Person", name: a.author.trim() } } : {}),
  };
}

export function personJsonLd(p: Person): Data {
  return {
    "@context": "https://schema.org", "@type": "Person", name: p.name, url: absolute(`/sexsiyyetler/${p.slug}/`),
    ...(p.image ? { image: absolute(p.image) } : {}),
  };
}

/** Trail from the home page down to the current page, as [name, path] pairs. */
export function breadcrumbJsonLd(trail: [string, string][]): Data {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [["Ana səhifə", "/"], ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
  };
}
