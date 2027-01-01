import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const dashboardRoot = path.dirname(fileURLToPath(import.meta.url));

const adminAppUrl = (process.env.ADMIN_APP_URL ?? "http://127.0.0.1:2001").replace(/\/$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.join(dashboardRoot, "../../.."),
  async redirects() {
    return [
      {
        source: "/company/login",
        destination: "/login",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/admin",
        destination: `${adminAppUrl}/admin`,
      },
      {
        source: "/admin/:path*",
        destination: `${adminAppUrl}/admin/:path*`,
      },
    ];
  },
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
