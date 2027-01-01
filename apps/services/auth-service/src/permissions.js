export const PERMISSIONS = Object.freeze({
  MANAGE_PROFILE: "MANAGE_PROFILE",
  MANAGE_REPORT: "MANAGE_REPORT",
  MANAGE_GENERAL_SETTING: "MANAGE_GENERAL_SETTING",
  MANAGE_EMPLOYEES: "MANAGE_EMPLOYEES",
  MANAGE_MENU: "MANAGE_MENU",
  MANAGE_LISTING: "MANAGE_LISTING",
  MANAGE_ORDER_FORM: "MANAGE_ORDER_FORM",
});

export const ALL_PERMISSIONS = Object.freeze(Object.values(PERMISSIONS));

export const GROUP_CODES = Object.freeze({
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  MANAGER: "MANAGER",
  STAFF: "STAFF",
});

export const GROUP_SEED = Object.freeze([
  { code: GROUP_CODES.SUPER_ADMIN, name: "Super Admin", permissions: ALL_PERMISSIONS },
  {
    code: GROUP_CODES.ADMIN,
    name: "Admin",
    permissions: ALL_PERMISSIONS.filter((permission) => permission !== PERMISSIONS.MANAGE_EMPLOYEES),
  },
  {
    code: GROUP_CODES.MANAGER,
    name: "Manager",
    permissions: [
      PERMISSIONS.MANAGE_LISTING,
      PERMISSIONS.MANAGE_ORDER_FORM,
      PERMISSIONS.MANAGE_PROFILE,
      PERMISSIONS.MANAGE_GENERAL_SETTING,
      PERMISSIONS.MANAGE_REPORT,
    ],
  },
  {
    code: GROUP_CODES.STAFF,
    name: "Staff",
    permissions: [PERMISSIONS.MANAGE_LISTING, PERMISSIONS.MANAGE_ORDER_FORM, PERMISSIONS.MANAGE_PROFILE],
  },
]);

export {
  SESSION_EXPIRED_CODE,
  SESSION_EXPIRED_MESSAGE,
  SESSION_TTL_SECONDS,
} from "../../utils-services/src/constants.js";

export const SESSION_COOKIE = "gr_session";
export const PLATFORM_SESSION_COOKIE = "gr_platform_session";
export const LOGIN_MAX_FAILURES = 5;
export const LOGIN_LOCK_MINUTES = 15;
export const LOGIN_RATE_WINDOW_MINUTES = 15;
export const LOGIN_RATE_MAX_ATTEMPTS = 20;
export const COMPANY_CODE_STEP = 1000;
export const FIRST_COMPANY_CODE = 1000;
export const FIRST_EMPLOYEE_ID = 1001;
