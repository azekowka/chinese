import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Local single-user app.
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
