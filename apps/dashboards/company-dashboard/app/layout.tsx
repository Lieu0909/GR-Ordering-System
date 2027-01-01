import type { Metadata, Viewport } from "next";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { AuthGate } from "@/components/auth/AuthGate";
import { AppProvider } from "@/context/AppContext";
import { AuthProvider } from "@/context/AuthContext";
import { APP_NAME } from "@/constants";
import { colorPalette, paletteCss } from "@/styles/colorPalette";
import "@/styles/global.css";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "GDigital POS System for shop pre-orders",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: APP_NAME,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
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
