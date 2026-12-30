import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  basePath: "/admin",
};

export default nextConfig;

initOpenNextCloudflareForDev();
