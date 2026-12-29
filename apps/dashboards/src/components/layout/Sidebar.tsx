"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_GROUPS, ROUTES } from "@/constants";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { NavIcon } from "@/components/layout/NavIcon";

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
  const { translate } = useApp();
  const { company, hasPermission } = useAuth();
  const shopName = company?.name || "GR Ordering";
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 981px)");
    const update = () => setDesktopCollapsed(collapsed && media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [collapsed]);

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
        inert={desktopCollapsed}
        aria-hidden={desktopCollapsed}
      >
        <div className="sidebar-toolbar">
          <Link href={ROUTES.dashboard} className="sidebar-brand" onClick={onClose}>
            <span className="brand-mark">鸡</span>
            <span className="sidebar-brand-copy">
              <strong>{shopName}</strong>
              <small>{translate("appTitle")}</small>
            </span>
          </Link>
          <button
            className="icon-btn sidebar-collapse-btn"
            type="button"
            onClick={handleCollapse}
            aria-label={translate("header.collapseMenu")}
            title={translate("header.collapseMenu")}
          >
            ‹
          </button>
        </div>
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
      </aside>
    </>
  );
}
