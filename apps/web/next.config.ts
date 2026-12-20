import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  // Public images are already sized and compressed locally.
  images: { unoptimized: true },
};
export default config;
