import type { NextConfig } from "next";

// Server mode (Vercel): pages are prerendered and revalidated after admin edits.
const nextConfig: NextConfig = {
  // E2E builds into their own folder so they never overwrite a running local server.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // No floating Next.js badge in dev; it covered page text. Errors still show.
  devIndicators: false,
  trailingSlash: true,
  // Admin image uploads go through a Server Action: 4 MB image + multipart overhead.
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
  // This village used to be listed as a second mahal of the same name.
  redirects: async () => [{ source: "/mahallar/derecicek-2", destination: "/mahallar/derecicek/derecicek/", permanent: true }],
  images: { unoptimized: true },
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
