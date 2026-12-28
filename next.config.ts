import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No static export: /api/score is a server route (pages still prerender).
  trailingSlash: true,
  outputFileTracingRoot: path.join(__dirname),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
