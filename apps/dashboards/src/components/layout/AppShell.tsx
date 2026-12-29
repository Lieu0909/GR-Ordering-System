"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { LoadError } from "@/components/common/LoadError";
import { NotificationModal } from "@/components/modals/NotificationModal";
import { ROUTES } from "@/constants";
import { useApp } from "@/context/AppContext";
import { loadSidebarCollapsed, saveSidebarCollapsed } from "@/data/uiPrefs";

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [search, setSearch] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const { translate, loadError, reload } = useApp();

  useEffect(() => {
    setSidebarCollapsed(loadSidebarCollapsed());
  }, []);

  const searchTarget = useMemo(() => {
    if (pathname.startsWith("/pre-order/report")) return ROUTES.report;
    if (pathname.startsWith("/pre-order/menu")) return ROUTES.menu;
    if (pathname.startsWith("/pre-order/new") || pathname.includes("/edit")) return ROUTES.preOrderNew;
    return ROUTES.preOrder;
  }, [pathname]);

  function persistCollapsed(next: boolean) {
    setSidebarCollapsed(next);
    saveSidebarCollapsed(next);
  }

  function handleHeaderMenu() {
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 980px)").matches) {
      setMenuOpen(true);
      return;
    }
    persistCollapsed(false);
  }

  return (
    <div className={`app-shell ${sidebarCollapsed ? "is-sidebar-collapsed" : ""}`}>
      <Sidebar
        open={menuOpen}
        collapsed={sidebarCollapsed}
        onClose={() => setMenuOpen(false)}
        onCollapse={() => persistCollapsed(true)}
      />
      {sidebarCollapsed ? (
        <button
          className="sidebar-edge-reopen"
          type="button"
          onClick={() => persistCollapsed(false)}
          aria-label={translate("header.expandMenu")}
          title={translate("header.expandMenu")}
        >
          ›
        </button>
      ) : null}
      <div className="app-main">
        <Header
          search={search}
          sidebarCollapsed={sidebarCollapsed}
          onSearch={(value) => {
            setSearch(value);
            const params = new URLSearchParams();
            if (value.trim()) params.set("q", value.trim());
            router.replace(`${searchTarget}${params.toString() ? `?${params}` : ""}`);
          }}
          onMenu={handleHeaderMenu}
        />
        {loadError ? <LoadError message={loadError} onRetry={() => void reload()} /> : children}
      </div>
      <NotificationModal />
    </div>
  );
}
