import { STORAGE_KEYS } from "@/constants";

export const FAB_POSITION_STORAGE_KEY = STORAGE_KEYS.gdigitalFabTop;
export const FAB_DRAG_THRESHOLD_PX = 8;
export const FAB_VIEWPORT_PADDING_PX = 12;

export type FabViewport = {
  height: number;
  insetTop?: number;
  insetBottom?: number;
};

export function clampFabTop(top: number, fabHeight: number, viewport: FabViewport): number {
  const insetTop = Math.max(0, viewport.insetTop ?? 0);
  const insetBottom = Math.max(0, viewport.insetBottom ?? 0);
  const minTop = insetTop + FAB_VIEWPORT_PADDING_PX;
  const maxTop = Math.max(minTop, viewport.height - insetBottom - fabHeight - FAB_VIEWPORT_PADDING_PX);
  if (!Number.isFinite(top)) return minTop;
  return Math.min(maxTop, Math.max(minTop, top));
}

export function defaultFabTop(fabHeight: number, viewport: FabViewport, preferredBottom = 300): number {
  return clampFabTop(viewport.height - preferredBottom - fabHeight, fabHeight, viewport);
}

export function parseStoredFabTop(raw: string | null): number | null {
  if (raw == null || raw === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export function isFabDrag(deltaY: number, threshold = FAB_DRAG_THRESHOLD_PX): boolean {
  return Math.abs(deltaY) >= threshold;
}

export function loadFabTop(): number | null {
  if (typeof window === "undefined" || typeof window.localStorage === "undefined") return null;
  try {
    return parseStoredFabTop(window.localStorage.getItem(FAB_POSITION_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveFabTop(top: number) {
  if (typeof window === "undefined" || typeof window.localStorage === "undefined") return;
  try {
    window.localStorage.setItem(FAB_POSITION_STORAGE_KEY, String(Math.round(top)));
  } catch {
    // Persistence is best-effort; private mode or blocked storage should not break dragging.
  }
}

export function readSafeAreaInsets(): { top: number; bottom: number } {
  if (typeof document === "undefined") return { top: 0, bottom: 0 };
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);";
  document.body.appendChild(probe);
  const styles = window.getComputedStyle(probe);
  const top = Number.parseFloat(styles.paddingTop) || 0;
  const bottom = Number.parseFloat(styles.paddingBottom) || 0;
  probe.remove();
  return { top, bottom };
}
