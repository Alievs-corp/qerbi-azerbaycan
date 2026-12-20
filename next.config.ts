import type { NextConfig } from "next";

// Server mode (Vercel): pages are prerendered and revalidated after admin edits.
const nextConfig: NextConfig = {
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
