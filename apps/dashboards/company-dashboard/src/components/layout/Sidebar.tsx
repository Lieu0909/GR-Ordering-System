"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { APP_LOGO_SRC, APP_NAME, NAV_GROUPS, ROUTES } from "@/constants";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { NavIcon } from "@/components/layout/NavIcon";
import { landingPath } from "@/utils/landing";

export function Sidebar({
  open,
  collapsed,
  onClose,
  onCollapse,
}: {
  open: boolean;
  collapsed: boolean;
  onClose: () => void;
  onCollapse: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { translate } = useApp();
  const { hasPermission, user, logout } = useAuth();
  function handleCollapse() {
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 980px)").matches) {
      onClose();
      return;
    }
    onCollapse();
  }

  return (
    <>
      <div className={`sidebar-backdrop ${open ? "is-open" : ""}`} onClick={onClose} />
      <aside
        className={`sidebar ${open ? "is-open" : ""} ${collapsed ? "is-collapsed" : ""}`}
        aria-hidden={false}
      >
        <div className="sidebar-toolbar">
          <Link href={landingPath(user?.permissions)} className="sidebar-brand" onClick={onClose}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="app-logo" src={APP_LOGO_SRC} alt="" />
            <span className="sidebar-brand-copy">
              <strong>{APP_NAME}</strong>
            </span>
          </Link>
        </div>
        <div className="sidebar-nav">
          {NAV_GROUPS.map((group) => {
            const items = group.items.filter((item) => !item.permission || hasPermission(item.permission));
            if (!items.length) return null;
            return (
              <div key={group.id} className="nav-group">
                <p>{translate(group.labelKey)}</p>
                {items.map((item) => {
                  const active =
                    item.href === ROUTES.preOrder
                      ? pathname === ROUTES.preOrder
                      : item.href === ROUTES.preOrderNew
                        ? pathname === ROUTES.preOrderNew || pathname.includes("/edit")
                        : pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`nav-link ${active ? "is-active" : ""}`}
                      onClick={onClose}
                    >
                      <NavIcon name={item.icon} />
                      {translate(item.labelKey)}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
        <div className="sidebar-footer">
          <button
            className="nav-link sidebar-footer-btn"
            type="button"
            onClick={handleCollapse}
            aria-label={collapsed ? translate("header.expandMenu") : translate("header.collapseMenu")}
            title={collapsed ? translate("header.expandMenu") : translate("header.collapseMenu")}
          >
            <span aria-hidden="true">{collapsed ? "›" : "‹"}</span>
            <span className="sidebar-footer-label">
              {collapsed ? translate("header.expandMenu") : translate("header.collapseMenu")}
            </span>
          </button>
          <button
            className="nav-link sidebar-footer-btn"
            type="button"
            onClick={() => {
              void logout().then(() => router.replace("/login"));
            }}
          >
            <span className="sidebar-footer-label">{translate("header.logout")}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
