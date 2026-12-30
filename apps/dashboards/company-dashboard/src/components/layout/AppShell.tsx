"use client";

import { useEffect, useState, type ReactNode } from "react";
import { DemoExperience } from "@/components/gdigital/DemoExperience";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { LoadError } from "@/components/common/LoadError";
import { NotificationModal } from "@/components/modals/NotificationModal";
import { useApp } from "@/context/AppContext";
import { loadSidebarCollapsed, saveSidebarCollapsed } from "@/data/uiPrefs";

export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [demoWelcomeRequest, setDemoWelcomeRequest] = useState(0);
  const { translate, loadError, reload } = useApp();

  useEffect(() => {
    setSidebarCollapsed(loadSidebarCollapsed());
  }, []);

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
        onCollapse={() => persistCollapsed(!sidebarCollapsed)}
        onOpenDemoWelcome={() => setDemoWelcomeRequest((count) => count + 1)}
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
        <Header sidebarCollapsed={sidebarCollapsed} onMenu={handleHeaderMenu} />
        {loadError ? <LoadError message={loadError} onRetry={() => void reload()} /> : children}
      </div>
      <NotificationModal />
      <DemoExperience welcomeRequest={demoWelcomeRequest} />
    </div>
  );
}
