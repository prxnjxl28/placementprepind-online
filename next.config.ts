import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No static export: /api/score is a server route (pages still prerender).
  trailingSlash: true,
  poweredByHeader: false,
  outputFileTracingRoot: path.join(__dirname),
  images: { unoptimized: true },
  async headers() {
    return [{
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=()" },
        { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
      ],
    }];
  },
};

export default nextConfig;
