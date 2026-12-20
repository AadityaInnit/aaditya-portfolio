import type { NextConfig } from "next";

// Static export for GitHub Pages / Vercel / any static host.
// BASE_PATH: "" for a user site (username.github.io) or Vercel; "/repo-name" for a GitHub Pages project site.
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // cacheComponents / partialPrefetching are not supported with output: "export" (Next 16 static-exports guide)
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
