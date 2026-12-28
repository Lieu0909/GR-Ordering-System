export const SHOP_NAME = "老香港油鸡";

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;
export const PAGE_SIZE_OPTIONS = [20, 50] as const;

export const RECEIPT_PREFIX = "O";
export const RECEIPT_SEQUENCE_START = 100000;

export const ORDER_STATUS = {
  PRE_ORDER: "PRE_ORDER",
  TAKEN: "TAKEN",
  CANCELLED: "CANCELLED",
  ARCHIVED: "ARCHIVED",
} as const;

export const LISTING_TABS = ["PRE_ORDER", "TAKEN", "CANCELLED"] as const;

export const PAYMENT_STATUS = {
  PAID: "PAID",
  UNPAID: "UNPAID",
} as const;

export const RECEIPT_ID_MODE = {
  AUTO: "AUTO",
  MANUAL: "MANUAL",
} as const;

export const THEME = {
  LIGHT: "light",
  DARK: "dark",
} as const;

export const LANGUAGE = {
  EN: "en",
  ZH: "zh",
} as const;

export const STORAGE_KEYS = {
  settings: "gr.settings",
  categories: "gr.menu.categories",
  items: "gr.menu.items",
  options: "gr.menu.options",
  orders: "gr.orders",
  receiptSeq: "gr.receiptSeq",
  sidebarCollapsed: "gr.sidebarCollapsed",
} as const;

export const ROUTES = {
  home: "/",
  preOrder: "/pre-order",
  preOrderNew: "/pre-order/new",
  report: "/pre-order/report",
  menu: "/pre-order/menu",
  setting: "/setting",
  settingGeneral: "/setting/general",
  settingPreOrder: "/setting/pre-order",
} as const;

export const NAV_GROUPS = [
  {
    id: "preOrder",
    labelKey: "nav.groupPreOrder",
    items: [
      { href: ROUTES.preOrderNew, labelKey: "nav.orderForm", icon: "pos" },
      { href: ROUTES.preOrder, labelKey: "nav.orderListing", icon: "list" },
      { href: ROUTES.report, labelKey: "nav.report", icon: "report" },
      { href: ROUTES.menu, labelKey: "nav.menu", icon: "menu" },
    ],
  },
  {
    id: "setting",
    labelKey: "nav.groupSetting",
    items: [
      { href: ROUTES.settingGeneral, labelKey: "nav.settingGeneral", icon: "settings" },
      { href: ROUTES.settingPreOrder, labelKey: "nav.settingPreOrder", icon: "sliders" },
    ],
  },
] as const;

export const DEFAULT_SETTINGS = {
  theme: THEME.LIGHT,
  language: LANGUAGE.ZH,
  receipt_id_mode: RECEIPT_ID_MODE.AUTO,
  self_payment_confirm: true,
} as const;
