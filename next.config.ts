import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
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
