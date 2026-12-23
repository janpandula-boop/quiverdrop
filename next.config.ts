import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Netlify restores .next/cache between builds, and a preview went out with an old component
    // from it (2026-12-22). A full compile only takes seconds, so always build fresh.
    turbopackFileSystemCacheForBuild: false,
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
