import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Per request: SITE_URL is known on the server, not while the image is built. */
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/admin/" }, sitemap: `${siteUrl()}/sitemap.xml` };
}
