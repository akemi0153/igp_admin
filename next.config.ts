import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disable Turbopack to avoid source map issues
  experimental: {
    turbo: false
  },
  
  // Configure webpack to handle source maps properly
  webpack: (config, { dev, isServer }) => {
    if (dev) {
      config.devtool = 'eval-source-map';
    }
    return config;
  },
  
  // Ensure proper TypeScript handling
  typescript: {
    ignoreBuildErrors: false,
  },
  
  // Configure ESLint
  eslint: {
    ignoreDuringBuilds: false,
  }
};

export default nextConfig;
