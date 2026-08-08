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
      {
  source: "/terrorist-organization-teenage-and-terror/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/testimonials/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/environmentalists-or-in-pursuit-of-abolishment-of-my-rich-cultural-heritage/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/changing-norms-of-normalcy/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/download/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/testimonials/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/experiences-make-the-personality/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/about/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/happiness-tools/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/workshops/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/my-sons-himalyan-dream/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/appointment/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/soulspa/:path*",
  destination: "/",
  permanent: true,
},
{
  source: "/mental-health-condition-in-the-nation-the-truth/:path*",
  destination: "/",
  permanent: true,
},
    ];
  },
};

export default nextConfig;
