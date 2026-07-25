import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Required for correct auth cookie behavior behind Vercel’s proxy
  poweredByHeader: false,
};

export default nextConfig;
