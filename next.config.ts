import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produce a minimal, self-contained runtime artifact for EC2 deployment.
  // Static assets are copied into the artifact by the release packaging step.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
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
