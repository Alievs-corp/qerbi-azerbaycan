import type { NextConfig } from "next";

// Static export for GitHub Pages. cacheComponents / partialPrefetching are
// not supported with `output: 'export'` (see next/dist/docs static-exports.md).
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  trailingSlash: true,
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
