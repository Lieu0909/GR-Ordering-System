"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { PERMISSIONS } from "@/constants";
import { useRouter } from "next/navigation";
import { CompanyBrand } from "@/components/common/CompanyBrand";

type Props = {
  sidebarCollapsed: boolean;
  onMenu: () => void;
};

function avatarInitial(name: string) {
  const trimmed = name.trim();
  return trimmed ? Array.from(trimmed)[0] : "";
}

export function Header({ sidebarCollapsed, onMenu }: Props) {
  const { translate, theme, locale, saveSettings } = useApp();
  const { logout, hasPermission, user, company } = useAuth();
  const router = useRouter();
  const canManageSettings = hasPermission(PERMISSIONS.MANAGE_GENERAL_SETTING);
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
  const companyName = company?.name?.trim() || "";
  const userName = user?.name?.trim() || "";

  return (
    <header className="app-header">
      <button
        className={`icon-btn menu-btn ${sidebarCollapsed ? "is-visible" : ""}`}
        type="button"
        onClick={onMenu}
        aria-label={menuLabel}
        title={menuLabel}
      >
        <span className="menu-btn-bars" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>
      <CompanyBrand name={companyName} logo={company?.logo} />
      <div className="header-actions">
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
        {user ? (
          <span className="header-avatar" title={userName} aria-label={userName}>
            {user.profile_pic ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.profile_pic} alt="" />
            ) : (
              <span aria-hidden="true">{avatarInitial(userName)}</span>
            )}
          </span>
        ) : null}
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
