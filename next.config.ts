import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/*": ["./.docs/planning-artifacts/prds/prd-G08-holoien-bele-2026-11-08/case-data*.json"],
  },
};

export default nextConfig;
