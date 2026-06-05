import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  rewrites: async () => [
    {
      source: "/api/:path*",
      destination: `${process.env.BACKEND_URL ?? "http://localhost:3000"}/api/:path*`,
    },
  ],
};

export default nextConfig;
