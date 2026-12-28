import type { Metadata, Viewport } from "next";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { SHOP_NAME } from "@/constants";
import "@/styles/global.css";

export const metadata: Metadata = {
  title: SHOP_NAME,
  description: "Pre-Order MVP for 老香港油鸡",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: SHOP_NAME,
  },
};

export const viewport: Viewport = {
  themeColor: "#b42318",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh" data-theme="light">
      <body>
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
