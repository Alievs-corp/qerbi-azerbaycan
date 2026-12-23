import type { Metadata } from "next";

/** Where the site lives, for links that must be absolute (share previews, sitemap). Vercel supplies its own production domain. */
export function siteUrl(env: Record<string, string | undefined> = process.env): string {
  if (env.SITE_URL) return env.SITE_URL.replace(/\/+$/, "");
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

/** Share preview showing the page's own picture. Without one, the page keeps the site-wide picture (app/opengraph-image.jpg). */
export function shareImage(image: string | undefined): Metadata {
  return image ? { openGraph: { type: "article", locale: "az_AZ", siteName: "Qərbi Azərbaycan", images: [image] } } : {};
}
