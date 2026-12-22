import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["10.4.2.1", "192.168.8.106"],
  ...(process.env.PORTFOLIO_PREVIEW_DIST_DIR
    ? { distDir: process.env.PORTFOLIO_PREVIEW_DIST_DIR }
    : {}),
  images: {
    formats: ["image/webp", "image/avif"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
  },
};

export default nextConfig;
