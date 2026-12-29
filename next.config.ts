import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Pages only change with a deploy, so visits back to one reuse it instead of fetching it again.
    staleTimes: { static: 3600 },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
  async headers() {
    // These default to max-age=0, which costs a request on every page load.
    return [
      ...["/icon.svg", "/favicon.ico", "/apple-icon.png"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      })),
      {
        source: "/search-index.json",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/rankings/acceptance-rate", destination: "/schools", permanent: true },
      { source: "/rankings/sat", destination: "/schools?sort=sat&order=desc", permanent: true },
      { source: "/early-decision", destination: "/schools", permanent: true },
      { source: "/ivy-league", destination: "/schools", permanent: true },
      { source: "/list", destination: "/schools", permanent: true },
    ];
  },
};

export default nextConfig;
