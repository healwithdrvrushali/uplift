import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/hls-proxy/:path*",
        destination: "https://video.drvrushali.com/:path*",
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/category/:path*",
        destination: "/",
        permanent: true, // 301 redirect
      },
    ];
  },
};

export default nextConfig;
