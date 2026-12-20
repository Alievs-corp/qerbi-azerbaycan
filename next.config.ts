import type { NextConfig } from "next";

// Server mode (Vercel): pages are prerendered and revalidated after admin edits.
const nextConfig: NextConfig = {
  // E2E builds into their own folder so they never overwrite a running local server.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  trailingSlash: true,
  // Admin image uploads go through a Server Action: 4 MB image + multipart overhead.
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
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
