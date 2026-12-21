import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The contact form reads the address to send to from content/ while running.
  outputFileTracingIncludes: { "/": ["./content/**/*"] },
};

export default nextConfig;
