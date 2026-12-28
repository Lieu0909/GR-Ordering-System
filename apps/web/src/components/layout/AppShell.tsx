"use client";

import { useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { NotificationModal } from "@/components/modals/NotificationModal";
import { ROUTES } from "@/constants";

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  const searchTarget = useMemo(() => {
    if (pathname.startsWith("/pre-order/report")) return ROUTES.report;
    if (pathname.startsWith("/pre-order/menu")) return ROUTES.menu;
    if (pathname.startsWith("/pre-order/new") || pathname.includes("/edit")) return ROUTES.preOrderNew;
    return ROUTES.preOrder;
  }, [pathname]);

  return (
    <div className="app-shell">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="app-main">
        <Header
          search={search}
          onSearch={(value) => {
            setSearch(value);
            const params = new URLSearchParams();
            if (value.trim()) params.set("q", value.trim());
            router.replace(`${searchTarget}${params.toString() ? `?${params}` : ""}`);
          }}
          onMenu={() => setMenuOpen(true)}
        />
        {children}
      </div>
      <NotificationModal />
    </div>
  );
}
