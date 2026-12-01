import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 16.1 can serve an old globals.css from this cache after a dev restart.
  experimental: { turbopackFileSystemCacheForDev: false },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "github.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
};

export default nextConfig;
