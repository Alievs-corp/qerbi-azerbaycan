import type { NextConfig } from "next";
import { SECURITY_HEADERS } from "./lib/security-headers";

// Server mode (Vercel): pages are prerendered and revalidated after admin edits.
const nextConfig: NextConfig = {
  // E2E builds into their own folder so they never overwrite a running local server.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // No floating Next.js badge in dev; it covered page text. Errors still show.
  devIndicators: false,
  trailingSlash: true,
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: SECURITY_HEADERS }],
  // Admin image uploads go through a Server Action: 4 MB image + multipart overhead.
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
  redirects: async () => [
    // This village used to be listed as a second mahal of the same name.
    { source: "/mahallar/derecicek-2", destination: "/mahallar/derecicek/derecicek/", permanent: true },
    // Names that came broken from the old site.
    { source: "/sexsiyyetler/haci-sul-yman-qacar-irevani", destination: "/sexsiyyetler/haci-suleyman-qacar-irevani/", permanent: true },
    { source: "/sexsiyyetler/dovlet-idareciliyinden-repressiya-qurbanligina-maqsud-memmedovun-omur-yolu", destination: "/sexsiyyetler/maqsud-memmedov/", permanent: true },
  ],
  // Smaller WebP copies are made on first request and kept in .next/cache. lib/photo.ts writes the addresses.
  images: {
    localPatterns: [{ pathname: "/media/**", search: "" }, { pathname: "/uploads/**", search: "" }],
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    maximumDiskCacheSize: 1_000_000_000,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
