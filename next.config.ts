import type { NextConfig } from "next";
import { getNextDistDir } from "./scripts/next-cache.mjs";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  distDir: getNextDistDir(),
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
