import type { NextConfig } from "next";

// Where the Express backend lives. Locally: http://localhost:5000. On Vercel: the Render address
const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:5000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,

  // Runs Tailwind on every CSS file. Don't remove
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // Only allow optimised images from our own Cloudinary account
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dj89w6ivm/**",
      },
    ],
  },

  // The browser calls /api/... on the SHOP's own address, and Next.js passes it to the backend.
  // One address = the sign-in cookie is "same site", so it works in every browser (iPhones included)
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;