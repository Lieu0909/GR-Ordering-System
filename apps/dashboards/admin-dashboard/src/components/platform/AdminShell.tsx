"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getPlatformMe, logoutPlatform } from "@/api/auth";
import { useBackdropClose } from "@/hooks/useBackdropClose";
import { t, type Locale } from "@/utils/i18n";
import {
  SESSION_EXPIRED_CODE,
  SESSION_EXPIRED_EVENT,
  loginPathWithExpiry,
  shouldAnnounceSessionExpiry,
} from "@/utils/sessionExpiry";

const THEME_KEY = "gr.admin.theme";
const LOCALE_KEY = "gr.admin.locale";

const AdminLocaleContext = createContext<Locale>("en");

export function useAdminLocale() {
  return useContext(AdminLocaleContext);
}

export function statusLabel(locale: Locale, status?: string) {
  const key = String(status || "").toLowerCase();
  if (key === "active" || key === "inactive" || key === "suspended" || key === "invited") {
    return t(locale, `status.${key}`);
  }
  return status || "";
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [prefsReady, setPrefsReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [companyOpen, setCompanyOpen] = useState(true);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [locale, setLocale] = useState<Locale>("en");
  const [signedIn, setSignedIn] = useState(false);
  const translate = (path: string) => t(locale, path);
  const backdropClose = useBackdropClose(() => setMenuOpen(false));

  useEffect(() => {
    const storedTheme = window.localStorage.getItem(THEME_KEY);
    const storedLocale = window.localStorage.getItem(LOCALE_KEY);
    if (storedTheme === "dark" || storedTheme === "light") setTheme(storedTheme);
    if (storedLocale === "en" || storedLocale === "zh") setLocale(storedLocale);
    setPrefsReady(true);
  }, []);

  useEffect(() => {
    if (!prefsReady) return;
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = pathname === "/login" ? "en" : locale;
    window.localStorage.setItem(THEME_KEY, theme);
    window.localStorage.setItem(LOCALE_KEY, locale);
  }, [pathname, theme, locale, prefsReady]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    void getPlatformMe()
      .then(() => {
        setSignedIn(true);
        if (pathname === "/login") router.replace("/");
      })
      .catch((error: Error & { code?: string }) => {
        setSignedIn(false);
        const expired = error?.code === SESSION_EXPIRED_CODE;
        if (pathname !== "/login") {
          router.replace(expired ? loginPathWithExpiry("/login") : "/login");
        } else if (expired) {
          router.replace(loginPathWithExpiry("/login"));
        }
      })
      .finally(() => setReady(true));
  }, [pathname, router]);

  useEffect(() => {
    function onSessionExpired(event: Event) {
      const detail = (event as CustomEvent<{ code?: string }>).detail;
      const expired = shouldAnnounceSessionExpiry(detail?.code, signedIn);
      setSignedIn(false);
      if (pathname !== "/login") {
        router.replace(expired ? loginPathWithExpiry("/login") : "/login");
      } else if (expired) {
        router.replace(loginPathWithExpiry("/login"));
      }
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
  }, [pathname, router, signedIn]);

  if (!ready) return <div className="auth-screen">Loading…</div>;
  if (pathname === "/login") return <>{children}</>;

  return (
    <AdminLocaleContext.Provider value={locale}>
      <div className={`admin-shell ${menuOpen ? "is-menu-open" : ""} ${collapsed ? "is-collapsed" : ""}`}>
        <aside className="admin-sidebar">
          <strong className="admin-brand">{translate("platform.title")}</strong>
          <nav className="admin-nav">
            <Link className={pathname === "/" ? "is-active" : ""} href="/">
              {translate("nav.dashboard")}
            </Link>
            <button
              className="admin-nav-group"
              type="button"
              aria-expanded={companyOpen}
              onClick={() => setCompanyOpen((open) => !open)}
            >
              {translate("nav.companyManagement")}
            </button>
            {companyOpen ? (
              <div className="admin-nav-sub">
                <Link className={pathname.startsWith("/companies") ? "is-active" : ""} href="/companies">
                  {translate("nav.company")}
                </Link>
                <Link className={pathname.startsWith("/employees") ? "is-active" : ""} href="/employees">
                  {translate("nav.employee")}
                </Link>
              </div>
            ) : null}
          </nav>
          <div className="admin-sidebar-tools">
            <button className="chip-btn" type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
              {theme === "light" ? translate("header.themeDark") : translate("header.themeLight")}
            </button>
            <button className="chip-btn" type="button" onClick={() => setLocale(locale === "zh" ? "en" : "zh")}>
              {locale === "zh" ? "EN" : "中文"}
            </button>
            <button
              className="chip-btn"
              type="button"
              onClick={() => {
                if (window.matchMedia("(max-width: 980px)").matches) {
                  setMenuOpen(false);
                  return;
                }
                setCollapsed((value) => !value);
              }}
            >
              {collapsed ? translate("nav.expand") : translate("nav.collapse")}
            </button>
            <button
              className="chip-btn"
              type="button"
              onClick={() => {
                void logoutPlatform().then(() => router.replace("/login"));
              }}
            >
              {translate("header.logout")}
            </button>
          </div>
        </aside>
        {menuOpen ? (
          <button className="admin-backdrop" type="button" aria-label="Close menu" {...backdropClose} />
        ) : null}
        <div className="admin-main">
          <header className="admin-header">
            <button className="chip-btn admin-menu-btn" type="button" onClick={() => setMenuOpen(true)}>
              {translate("nav.menu")}
            </button>
            <span>{translate("platform.title")}</span>
          </header>
          <main className="admin-body">{children}</main>
        </div>
      </div>
    </AdminLocaleContext.Provider>
  );
}
