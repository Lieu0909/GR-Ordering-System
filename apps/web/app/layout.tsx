import type { Metadata, Viewport } from "next";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { AppProvider } from "@/context/AppContext";
import { AppShell } from "@/components/layout/AppShell";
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
  themeColor: "#f97316",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh" data-theme="light" suppressHydrationWarning>
      <body>
        <ServiceWorkerRegister />
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
