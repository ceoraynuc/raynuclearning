import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [{ source: "/programs", destination: "/tests", permanent: true }];
  },
};

export default nextConfig;
