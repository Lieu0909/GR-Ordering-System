import { STORAGE_KEYS } from "@/constants";

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function parseSidebarCollapsed(raw: string | null): boolean {
  return raw === "1" || raw === "true";
}

export function loadSidebarCollapsed(): boolean {
  if (!canUseStorage()) return false;
  return parseSidebarCollapsed(window.localStorage.getItem(STORAGE_KEYS.sidebarCollapsed));
}

export function saveSidebarCollapsed(collapsed: boolean) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEYS.sidebarCollapsed, collapsed ? "1" : "0");
}
