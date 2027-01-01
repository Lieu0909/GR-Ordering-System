import { createRequire } from "node:module";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  basePath: "/admin",
};

export default nextConfig;

// Docker and local Node never set DEPLOY_TARGET. Only cf:* scripts and the
// Cloudflare Worker set it, so next.config can load without OpenNext installed.
if (process.env.DEPLOY_TARGET === "cloudflare") {
  const require = createRequire(import.meta.url);
  const { initOpenNextCloudflareForDev } = require("@opennextjs/cloudflare") as {
    initOpenNextCloudflareForDev: () => void;
  };
  initOpenNextCloudflareForDev();
}
