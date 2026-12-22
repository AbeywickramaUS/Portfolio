import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a project's object travel from the shelf to its own page.
  experimental: { viewTransition: true },
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
