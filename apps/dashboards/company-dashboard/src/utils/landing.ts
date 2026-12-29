import { PERMISSIONS, ROUTES } from "@/constants";
import type { Permission } from "@/api/auth";

export function landingPath(permissions: Permission[] | undefined) {
  const granted = new Set(permissions ?? []);
  if (granted.has(PERMISSIONS.MANAGE_LISTING)) return ROUTES.preOrder;
  if (granted.has(PERMISSIONS.MANAGE_ORDER_FORM)) return ROUTES.preOrderNew;
  if (granted.has(PERMISSIONS.MANAGE_MENU)) return ROUTES.menu;
  if (granted.has(PERMISSIONS.MANAGE_REPORT)) return ROUTES.report;
  if (granted.has(PERMISSIONS.MANAGE_PROFILE)) return ROUTES.settingProfile;
  if (granted.has(PERMISSIONS.MANAGE_GENERAL_SETTING)) return ROUTES.settingGeneral;
  if (granted.has(PERMISSIONS.MANAGE_EMPLOYEES)) return ROUTES.settingEmployees;
  return ROUTES.settingProfile;
}
