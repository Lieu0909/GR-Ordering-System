"use client";

import { useEffect, useState } from "react";
import { useHealth } from "@/hooks/useHealth";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { PERMISSIONS, SHOP_NAME } from "@/constants";
import { useRouter } from "next/navigation";
import { CompanyBrand } from "@/components/common/CompanyBrand";

type Props = {
  sidebarCollapsed: boolean;
  onMenu: () => void;
};

export function Header({ sidebarCollapsed, onMenu }: Props) {
  const { translate, theme, locale, saveSettings } = useApp();
  const { logout, hasPermission, user, company } = useAuth();
  const router = useRouter();
  const canManageSettings = hasPermission(PERMISSIONS.MANAGE_GENERAL_SETTING);
  const health = useHealth();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 980px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const menuLabel =
    !isMobile && sidebarCollapsed ? translate("header.expandMenu") : translate("header.openMenu");
  const companyName = company?.name?.trim() || SHOP_NAME;

  return (
    <header className="app-header">
      <button
        className={`icon-btn menu-btn ${sidebarCollapsed ? "is-visible" : ""}`}
        type="button"
        onClick={onMenu}
        aria-label={menuLabel}
        title={menuLabel}
      >
        ☰
      </button>
      <CompanyBrand name={companyName} logo={company?.logo} />
      <div className="header-actions">
        <span className={`health-pill ${health.data ? "is-ok" : "is-down"}`}>
          {health.data ? translate("header.healthOk") : translate("header.healthDown")}
        </span>
        {canManageSettings ? (
          <>
            <button
              className="chip-btn"
              type="button"
              onClick={() => void saveSettings({ theme: theme === "light" ? "dark" : "light" }).catch(() => undefined)}
            >
              {theme === "light" ? translate("header.themeDark") : translate("header.themeLight")}
            </button>
            <button
              className="chip-btn"
              type="button"
              onClick={() => void saveSettings({ language: locale === "zh" ? "en" : "zh" }).catch(() => undefined)}
            >
              {locale === "zh" ? "EN" : "中文"}
            </button>
          </>
        ) : null}
        {user ? <span className="health-pill is-ok header-user">{user.name}</span> : null}
        <button
          className="chip-btn"
          type="button"
          onClick={() => {
            void logout().then(() => router.replace("/login"));
          }}
        >
          {translate("header.logout")}
        </button>
      </div>
    </header>
  );
}
