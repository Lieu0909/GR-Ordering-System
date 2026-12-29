import type { Metadata, Viewport } from "next";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { AuthGate } from "@/components/auth/AuthGate";
import { AppProvider } from "@/context/AppContext";
import { AuthProvider } from "@/context/AuthContext";
import { SHOP_NAME } from "@/constants";
import { colorPalette, paletteCss } from "@/styles/colorPalette";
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
  width: "device-width",
  initialScale: 1,
  themeColor: colorPalette.light["theme-color"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh" data-theme="light" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: paletteCss() }} />
      </head>
      <body>
        <ServiceWorkerRegister />
        <AuthProvider>
          <AppProvider>
            <AuthGate>{children}</AuthGate>
          </AppProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
