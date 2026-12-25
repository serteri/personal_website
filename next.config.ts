import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @ts-ignore
  eslint: {
    // Uyarı: Bu ayar ESLint hatalarını üretim (production) yapısında yok sayar.
    ignoreDuringBuilds: true,
  },
  // Embeds must be frameable from any client website
  async headers() {
    // Private URLs carry tokens or client data: never send them as a Referer, never index them.
    const privateHeaders = [
      { key: "Referrer-Policy", value: "no-referrer" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ];
    return [
      // Later entries win for the same header, so the site-wide default comes first.
      { source: "/:path*", headers: [{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
      {
        source: "/embed/:path*",
        headers: [{ key: "Content-Security-Policy", value: "frame-ancestors *" }],
      },
      ...["/book/manage/:path*", "/admin/:path*", "/dashboard/:path*", "/embed/:path*"].map((source) => ({ source, headers: privateHeaders })),
      {
        source: "/ai-receptionist",
        has: [{ type: "query" as const, key: "invite" }],
        headers: privateHeaders,
      },
    ];
  },
  // Old service pages were removed; keep indexed URLs from 404ing.
  async redirects() {
    return [
      { source: "/whatwedo", destination: "/#services", permanent: true },
      { source: "/whatwedo/:path*", destination: "/#services", permanent: true },
    ];
  },
};

export default nextConfig;
