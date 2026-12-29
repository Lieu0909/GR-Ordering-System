import type { NextConfig } from "next";

const adminAppUrl = (process.env.ADMIN_APP_URL ?? "http://127.0.0.1:2001").replace(/\/$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: "/company/login",
        destination: "/login",
        permanent: false,
      },
      {
        source: "/dashboard",
        destination: "/pre-order",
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
