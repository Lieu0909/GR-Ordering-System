import type { Metadata, Viewport } from "next";
import { AdminShell } from "@/components/platform/AdminShell";
import { colorPalette, paletteCss } from "@/styles/colorPalette";
import "@/styles/global.css";

export const metadata: Metadata = {
  title: "GR POS Management System",
  description: "Create companies and manage employees for GR Ordering System.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: colorPalette.light["theme-color"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: paletteCss() }} />
      </head>
      <body>
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
