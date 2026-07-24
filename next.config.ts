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
        permanent: true, 
      },
      {
        source: "/blogs/:path*",
        destination: "/",
        permanent: true, 
      },
      {
        source: "/publications/:path*",
        destination: "/",
        permanent: true, 
      },
    ];
  },
};

export default nextConfig;
