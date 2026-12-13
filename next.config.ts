import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Local single-user app.
  // The API routes read courseware/ and data/ with fs at request time; on
  // Vercel those files must be traced into the serverless functions.
  outputFileTracingIncludes: {
    "/api/courseware/*": ["./courseware/**/*", "./data/courseware-index.json", "./data/media/**/*", "./data/converted/**/*"],
  },
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
