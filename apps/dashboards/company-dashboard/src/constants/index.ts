export const SHOP_NAME = "老香港油鸡";
export const APP_NAME = "GDigital POS System";
export const APP_LOGO_SRC = "/gdigital-pos-logo.png";
export const SHOP_TIMEZONE = "Asia/Kuala_Lumpur";

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;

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
  sidebarCollapsed: "gr.sidebarCollapsed",
} as const;

export const PERMISSIONS = {
  MANAGE_PROFILE: "MANAGE_PROFILE",
  MANAGE_REPORT: "MANAGE_REPORT",
  MANAGE_GENERAL_SETTING: "MANAGE_GENERAL_SETTING",
  MANAGE_EMPLOYEES: "MANAGE_EMPLOYEES",
  MANAGE_MENU: "MANAGE_MENU",
  MANAGE_LISTING: "MANAGE_LISTING",
  MANAGE_ORDER_FORM: "MANAGE_ORDER_FORM",
} as const;

export const ROUTES = {
  home: "/",
  login: "/login",
  changePassword: "/change-password",
  dashboard: "/dashboard",
  preOrder: "/pre-order",
  preOrderNew: "/pre-order/new",
  report: "/pre-order/report",
  menu: "/pre-order/menu",
  setting: "/setting",
  settingGeneral: "/setting/general",
  settingPreOrder: "/setting/pre-order",
  settingProfile: "/setting/profile",
  settingEmployees: "/setting/employees",
} as const;

export const NAV_GROUPS = [
  {
    id: "dashboard",
    labelKey: "nav.groupDashboard",
    items: [{ href: ROUTES.dashboard, labelKey: "nav.dashboard", icon: "dashboard", permission: null }],
  },
  {
    id: "preOrder",
    labelKey: "nav.groupPreOrder",
    items: [
      { href: ROUTES.preOrderNew, labelKey: "nav.orderForm", icon: "pos", permission: PERMISSIONS.MANAGE_ORDER_FORM },
      { href: ROUTES.preOrder, labelKey: "nav.orderListing", icon: "list", permission: PERMISSIONS.MANAGE_LISTING },
      { href: ROUTES.menu, labelKey: "nav.menu", icon: "menu", permission: PERMISSIONS.MANAGE_MENU },
    ],
  },
  {
    id: "report",
    labelKey: "nav.groupReport",
    items: [{ href: ROUTES.report, labelKey: "nav.report", icon: "report", permission: PERMISSIONS.MANAGE_REPORT }],
  },
  {
    id: "setting",
    labelKey: "nav.groupSetting",
    items: [
      { href: ROUTES.settingProfile, labelKey: "nav.settingProfile", icon: "settings", permission: PERMISSIONS.MANAGE_PROFILE },
      { href: ROUTES.settingGeneral, labelKey: "nav.settingGeneral", icon: "settings", permission: PERMISSIONS.MANAGE_GENERAL_SETTING },
      { href: ROUTES.settingPreOrder, labelKey: "nav.settingPreOrder", icon: "sliders", permission: PERMISSIONS.MANAGE_GENERAL_SETTING },
      { href: ROUTES.settingEmployees, labelKey: "nav.settingEmployees", icon: "list", permission: PERMISSIONS.MANAGE_EMPLOYEES },
    ],
  },
] as const;

export const DEFAULT_SETTINGS = {
  theme: THEME.LIGHT,
  language: LANGUAGE.ZH,
  receipt_id_mode: RECEIPT_ID_MODE.AUTO,
  self_payment_confirm: true,
} as const;
