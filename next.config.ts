import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/programs", destination: "/tests", permanent: true }];
  },
};

export default nextConfig;
