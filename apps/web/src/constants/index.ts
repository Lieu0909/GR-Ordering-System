export const SHOP_NAME = "老香港油鸡";

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;

export const ROUTES = {
  home: "/",
  preOrder: "/pre-order",
  preOrderNew: "/pre-order/new",
  report: "/pre-order/report",
  menu: "/pre-order/menu",
  settingGeneral: "/setting/general",
  settingPreOrder: "/setting/pre-order",
} as const;

export const NAV_ITEMS = [
  { href: ROUTES.preOrder, labelKey: "nav.preOrder" },
  { href: ROUTES.report, labelKey: "nav.report" },
  { href: ROUTES.menu, labelKey: "nav.menu" },
  { href: ROUTES.settingGeneral, labelKey: "nav.setting" },
] as const;
