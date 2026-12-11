import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Keep the local preview clean — no dev badge over the design.
  devIndicators: false,
};

export default nextConfig;
