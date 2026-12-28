"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_GROUPS, ROUTES, SHOP_NAME } from "@/constants";
import { useApp } from "@/context/AppContext";
import { NavIcon } from "@/components/layout/NavIcon";

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { translate } = useApp();

  return (
    <>
      <div className={`sidebar-backdrop ${open ? "is-open" : ""}`} onClick={onClose} />
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <Link href="/pre-order/new" className="sidebar-brand" onClick={onClose}>
          <span className="brand-mark">鸡</span>
          <span>
            <strong>{SHOP_NAME}</strong>
            <small>{translate("appTitle")}</small>
          </span>
        </Link>
        {NAV_GROUPS.map((group) => (
          <div key={group.id} className="nav-group">
            <p>{translate(group.labelKey)}</p>
            {group.items.map((item) => {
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
        ))}
      </aside>
    </>
  );
}
