/**
 * Single source of truth for every UI color.
 *
 * CSS custom properties are generated from this file by `paletteCss()` and
 * injected in `app/layout.tsx`. Do not copy these hex values into `global.css`
 * or components — reference the semantic names (`var(--success-color)`,
 * `bg-button-primary`, `colorPalette.light["accent-color"]`, and so on).
 *
 * Rebrand: edit the values below, keep the names, then update
 * `public/manifest.json` and the PWA icons to match `theme-color`,
 * `background-color`, `accent-soft-color`, and `text-color`.
 */

export type ThemeName = "light" | "dark";

export type PaletteTokens = {
  "background-color": string;
  "surface-color": string;
  "surface-muted-color": string;
  "sidebar-color": string;
  "header-color": string;
  "header-text-color": string;
  "text-color": string;
  "muted-color": string;
  "border-color": string;
  "price-color": string;
  "accent-color": string;
  "accent-hover-color": string;
  "accent-active-color": string;
  "accent-text-color": string;
  "accent-soft-color": string;
  "page-title-color": string;
  "theme-color": string;
  "button-primary-color": string;
  "button-primary-hover-color": string;
  "button-primary-active-color": string;
  "button-primary-text-color": string;
  "button-secondary-color": string;
  "button-secondary-text-color": string;
  "button-secondary-border-color": string;
  "button-secondary-hover-color": string;
  "button-danger-color": string;
  "button-danger-hover-color": string;
  "button-danger-text-color": string;
  "success-color": string;
  "success-color-soft": string;
  "error-color": string;
  "error-color-soft": string;
  "warning-color": string;
  "warning-color-soft": string;
  "info-color": string;
  "info-color-soft": string;
  "cart-action-color": string;
  "overlay-color": string;
  "focus-ring-color": string;
  "focus-ring-soft-color": string;
  "danger-ring-color": string;
  "scrollbar-color": string;
  "shadow-color": string;
  "alert-shadow-color": string;
  "scrollbar-thumb-color": string;
  "scrollbar-thumb-hover-color": string;
  "modal-surface-color": string;
  "modal-border-color": string;
  "modal-muted-color": string;
  "input-surface-color": string;
  "input-text-color": string;
  "input-placeholder-color": string;
  "alert-surface-color": string;
  "alert-close-color": string;
  "alert-close-hover-color": string;
  "alert-title-color": string;
  "alert-body-color": string;
  "alert-icon-color": string;
  "alert-icon-soft-color": string;
  "alert-button-success-color": string;
  "alert-button-success-hover-color": string;
  "alert-button-danger-color": string;
  "alert-button-danger-hover-color": string;
  "alert-button-secondary-color": string;
  "alert-button-secondary-text-color": string;
  "alert-button-secondary-border-color": string;
  "alert-button-secondary-hover-color": string;
  "tone-success-from-color": string;
  "tone-success-to-color": string;
  "tone-error-from-color": string;
  "tone-error-to-color": string;
  "tone-warning-from-color": string;
  "tone-warning-to-color": string;
  "tone-info-from-color": string;
  "tone-info-to-color": string;
  "export-text-color": string;
  "export-detail-color": string;
  "export-header-color": string;
  "export-header-text-color": string;
  "export-page-color": string;
  "sidebar-backdrop-color": string;
  "dish-highlight-color": string;
  "dish-plate-color": string;
  "dish-rice-plate-color": string;
  "dish-lemon-color": string;
  "theme-preview-dark-icon-color": string;
  "theme-preview-dark-surface-color": string;
};

export const colorPalette: Record<ThemeName, PaletteTokens> = {
  light: {
    "background-color": "#F7F7F7",
    "surface-color": "#FFFFFF",
    "surface-muted-color": "#F3F4F6",
    "sidebar-color": "#FFFFFF",
    "header-color": "#FFFFFF",
    "header-text-color": "#111111",
    "text-color": "#111111",
    "muted-color": "#555555",
    "border-color": "#E5E7EB",
    "price-color": "#111111",
    "accent-color": "#F37021",
    "accent-hover-color": "#D95F16",
    "accent-active-color": "#C25110",
    "accent-text-color": "#FFFFFF",
    "accent-soft-color": "#FFF4EC",
    "page-title-color": "#F37021",
    "theme-color": "#F37021",
    "button-primary-color": "#F37021",
    "button-primary-hover-color": "#D95F16",
    "button-primary-active-color": "#C25110",
    "button-primary-text-color": "#FFFFFF",
    "button-secondary-color": "#FFFFFF",
    "button-secondary-text-color": "#404040",
    "button-secondary-border-color": "#D4D4D4",
    "button-secondary-hover-color": "#FAFAFA",
    "button-danger-color": "#DC2626",
    "button-danger-hover-color": "#B91C1C",
    "button-danger-text-color": "#FFFFFF",
    "success-color": "#16a34a",
    "success-color-soft": "#B7E4C7",
    "error-color": "#ef4444",
    "error-color-soft": "#F5B7B1",
    "warning-color": "#d97706",
    "warning-color-soft": "#fef3c7",
    "info-color": "#5DADE2",
    "info-color-soft": "#AED6F1",
    "cart-action-color": "#F37021",
    "overlay-color": "rgba(17, 17, 17, 0.45)",
    "focus-ring-color": "rgba(243, 112, 33, 0.28)",
    "focus-ring-soft-color": "rgba(243, 112, 33, 0.18)",
    "danger-ring-color": "rgba(239, 68, 68, 0.22)",
    "scrollbar-color": "rgba(17, 17, 17, 0.28)",
    "shadow-color": "rgba(17, 17, 17, 0.06)",
    "alert-shadow-color": "rgba(17, 17, 17, 0.16)",
    "scrollbar-thumb-color": "rgba(17, 17, 17, 0.22)",
    "scrollbar-thumb-hover-color": "rgba(17, 17, 17, 0.4)",
    "modal-surface-color": "#FFFFFF",
    "modal-border-color": "#E5E5E5",
    "modal-muted-color": "#737373",
    "input-surface-color": "#FFFFFF",
    "input-text-color": "#111111",
    "input-placeholder-color": "#6b7280",
    "alert-surface-color": "#FFFFFF",
    "alert-close-color": "#c5c5c5",
    "alert-close-hover-color": "#8a8a8a",
    "alert-title-color": "#7a7a7a",
    "alert-body-color": "#b0b0b0",
    "alert-icon-color": "#d97706",
    "alert-icon-soft-color": "#fef3c7",
    "alert-button-success-color": "#8fdbc0",
    "alert-button-success-hover-color": "#78cdb0",
    "alert-button-danger-color": "#dc2626",
    "alert-button-danger-hover-color": "#b91c1c",
    "alert-button-secondary-color": "#FFFFFF",
    "alert-button-secondary-text-color": "#6b6b6b",
    "alert-button-secondary-border-color": "#e5e7eb",
    "alert-button-secondary-hover-color": "#f7f7f7",
    "tone-success-from-color": "#B7E4C7",
    "tone-success-to-color": "#7EC8E3",
    "tone-error-from-color": "#F5B7B1",
    "tone-error-to-color": "#E74C3C",
    "tone-warning-from-color": "#F8C471",
    "tone-warning-to-color": "#F37021",
    "tone-info-from-color": "#AED6F1",
    "tone-info-to-color": "#5DADE2",
    "export-text-color": "#111111",
    "export-detail-color": "#6E6E6E",
    "export-header-color": "#F37021",
    "export-header-text-color": "#FFFFFF",
    "export-page-color": "#505050",
    "sidebar-backdrop-color": "rgba(15, 23, 42, 0.4)",
    "dish-highlight-color": "#FFFFFF",
    "dish-plate-color": "#FFF7ED",
    "dish-rice-plate-color": "#FFFBEB",
    "dish-lemon-color": "#FDE047",
    "theme-preview-dark-icon-color": "#FFFFFF",
    "theme-preview-dark-surface-color": "#262626",
  },
  dark: {
    "background-color": "#000000",
    "surface-color": "#0D0D0D",
    "surface-muted-color": "#141414",
    "sidebar-color": "#0D0D0D",
    "header-color": "#0D0D0D",
    "header-text-color": "#FFFFFF",
    "text-color": "#FFFFFF",
    "muted-color": "#A3A3A3",
    "border-color": "#262626",
    "price-color": "#FFFFFF",
    "accent-color": "#F37021",
    "accent-hover-color": "#D95F16",
    "accent-active-color": "#C25110",
    "accent-text-color": "#FFFFFF",
    "accent-soft-color": "#2A1A10",
    "page-title-color": "#F37021",
    "theme-color": "#F37021",
    "button-primary-color": "#F37021",
    "button-primary-hover-color": "#D95F16",
    "button-primary-active-color": "#C25110",
    "button-primary-text-color": "#FFFFFF",
    "button-secondary-color": "#000000",
    "button-secondary-text-color": "#E5E5E5",
    "button-secondary-border-color": "#404040",
    "button-secondary-hover-color": "#171717",
    "button-danger-color": "#DC2626",
    "button-danger-hover-color": "#B91C1C",
    "button-danger-text-color": "#FFFFFF",
    "success-color": "#22c55e",
    "success-color-soft": "#B7E4C7",
    "error-color": "#ef4444",
    "error-color-soft": "#F5B7B1",
    "warning-color": "#d97706",
    "warning-color-soft": "#fef3c7",
    "info-color": "#5DADE2",
    "info-color-soft": "#AED6F1",
    "cart-action-color": "#F37021",
    "overlay-color": "rgba(0, 0, 0, 0.72)",
    "focus-ring-color": "rgba(243, 112, 33, 0.28)",
    "focus-ring-soft-color": "rgba(243, 112, 33, 0.18)",
    "danger-ring-color": "rgba(239, 68, 68, 0.22)",
    "scrollbar-color": "rgba(255, 255, 255, 0.28)",
    "shadow-color": "rgba(0, 0, 0, 0.45)",
    "alert-shadow-color": "rgba(0, 0, 0, 0.55)",
    "scrollbar-thumb-color": "rgba(255, 255, 255, 0.22)",
    "scrollbar-thumb-hover-color": "rgba(255, 255, 255, 0.4)",
    "modal-surface-color": "#000000",
    "modal-border-color": "#262626",
    "modal-muted-color": "#A3A3A3",
    "input-surface-color": "#000000",
    "input-text-color": "#FFFFFF",
    "input-placeholder-color": "#A3A3A3",
    "alert-surface-color": "#111111",
    "alert-close-color": "#737373",
    "alert-close-hover-color": "#d4d4d4",
    "alert-title-color": "#e5e5e5",
    "alert-body-color": "#a3a3a3",
    "alert-icon-color": "#d97706",
    "alert-icon-soft-color": "#fef3c7",
    "alert-button-success-color": "#8fdbc0",
    "alert-button-success-hover-color": "#78cdb0",
    "alert-button-danger-color": "#dc2626",
    "alert-button-danger-hover-color": "#b91c1c",
    "alert-button-secondary-color": "#111111",
    "alert-button-secondary-text-color": "#e5e5e5",
    "alert-button-secondary-border-color": "#333333",
    "alert-button-secondary-hover-color": "#1a1a1a",
    "tone-success-from-color": "#B7E4C7",
    "tone-success-to-color": "#7EC8E3",
    "tone-error-from-color": "#F5B7B1",
    "tone-error-to-color": "#E74C3C",
    "tone-warning-from-color": "#F8C471",
    "tone-warning-to-color": "#F37021",
    "tone-info-from-color": "#AED6F1",
    "tone-info-to-color": "#5DADE2",
    "export-text-color": "#111111",
    "export-detail-color": "#6E6E6E",
    "export-header-color": "#F37021",
    "export-header-text-color": "#FFFFFF",
    "export-page-color": "#505050",
    "sidebar-backdrop-color": "rgba(15, 23, 42, 0.4)",
    "dish-highlight-color": "#FFFFFF",
    "dish-plate-color": "#FFF7ED",
    "dish-rice-plate-color": "#FFFBEB",
    "dish-lemon-color": "#FDE047",
    "theme-preview-dark-icon-color": "#FFFFFF",
    "theme-preview-dark-surface-color": "#262626",
  },
};

export const dishScenes = {
  "soy-chicken": { bg: "#8a3b12", mid: "#d97706", dark: "#431407", kind: "chicken" },
  "white-chicken": { bg: "#d6c2a8", mid: "#f5efe6", dark: "#a8a29e", kind: "chicken" },
  "roast-chicken": { bg: "#9a3412", mid: "#ea580c", dark: "#431407", kind: "chicken" },
  "chicken-wing": { bg: "#7c2d12", mid: "#c2410c", dark: "#431407", kind: "chicken" },
  "chicken-feet": { bg: "#a16207", mid: "#eab308", dark: "#713f12", kind: "chicken" },
  "wanton-dry": { bg: "#854d0e", mid: "#facc15", dark: "#422006", kind: "noodle" },
  "wanton-soup": { bg: "#b45309", mid: "#fde68a", dark: "#78350f", kind: "noodle" },
  "wanton-bowl": { bg: "#c2410c", mid: "#fdba74", dark: "#7c2d12", kind: "noodle" },
  "chicken-rice": { bg: "#a16207", mid: "#fde047", dark: "#713f12", kind: "rice" },
  "steamed-rice": { bg: "#cbd5e1", mid: "#f8fafc", dark: "#64748b", kind: "rice" },
  "soy-rice": { bg: "#92400e", mid: "#f59e0b", dark: "#451a03", kind: "rice" },
  "lemon-tea": { bg: "#3f6212", mid: "#facc15", dark: "#1a2e05", kind: "drink" },
  "hot-tea": { bg: "#7c2d12", mid: "#fdba74", dark: "#431407", kind: "drink" },
  "iced-tea": { bg: "#0c4a6e", mid: "#7dd3fc", dark: "#082f49", kind: "drink" },
} as const;

export type DishSceneName = keyof typeof dishScenes;

const LEGACY_ALIASES: Record<string, keyof PaletteTokens> = {
  bg: "background-color",
  surface: "surface-color",
  "surface-muted": "surface-muted-color",
  sidebar: "sidebar-color",
  text: "text-color",
  muted: "muted-color",
  accent: "accent-color",
  "accent-hover": "accent-hover-color",
  "accent-active": "accent-active-color",
  "accent-text": "accent-text-color",
  "accent-soft": "accent-soft-color",
  border: "border-color",
  ok: "success-color",
  danger: "error-color",
  "cart-action": "cart-action-color",
  price: "price-color",
};

function themeBlock(theme: ThemeName): string {
  const tokens = colorPalette[theme];
  const lines = (Object.keys(tokens) as Array<keyof PaletteTokens>).map(
    (name) => `  --${name}: ${tokens[name]};`,
  );
  for (const [alias, token] of Object.entries(LEGACY_ALIASES)) {
    lines.push(`  --${alias}: var(--${token});`);
  }
  lines.push(`  --shadow: 0 10px 30px var(--shadow-color);`);
  lines.push(`  --alert-shadow: 0 18px 50px var(--alert-shadow-color);`);
  lines.push(`  color-scheme: ${theme};`);
  return lines.join("\n");
}

/** CSS generated from `colorPalette`. Injected once in the root layout. */
export function paletteCss(): string {
  return `:root,\n[data-theme="light"] {\n${themeBlock("light")}\n}\n\n[data-theme="dark"] {\n${themeBlock("dark")}\n}\n`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const raw = hex.replace("#", "");
  const full = raw.length === 3 ? raw.split("").map((part) => part + part).join("") : raw;
  return [
    Number.parseInt(full.slice(0, 2), 16),
    Number.parseInt(full.slice(2, 4), 16),
    Number.parseInt(full.slice(4, 6), 16),
  ];
}

export function exportPalette() {
  const tokens = colorPalette.light;
  return {
    text: hexToRgb(tokens["export-text-color"]),
    detail: hexToRgb(tokens["export-detail-color"]),
    header: hexToRgb(tokens["export-header-color"]),
    headerText: hexToRgb(tokens["export-header-text-color"]),
    page: hexToRgb(tokens["export-page-color"]),
  };
}

export function toneStroke(tone: "success" | "error" | "warning" | "info") {
  const tokens = colorPalette.light;
  return {
    from: tokens[`tone-${tone}-from-color`],
    to: tokens[`tone-${tone}-to-color`],
  };
}
