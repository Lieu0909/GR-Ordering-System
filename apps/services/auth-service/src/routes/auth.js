import { Router } from "express";
import { asyncHandler } from "../../../utils-services/src/express/middleware.js";
import { PERMISSIONS } from "../permissions.js";

export function createAuthRouter(controller, middleware) {
  const router = Router();
  router.post("/auth/login", asyncHandler(controller.login));
  router.post("/auth/logout", middleware.attachShopAuth, asyncHandler(controller.logout));
  router.get("/auth/me", middleware.attachShopAuth, middleware.requireShopAuth, asyncHandler(controller.me));
  router.post(
    "/auth/change-password",
    middleware.attachShopAuth,
    middleware.requireShopAuth,
    asyncHandler(controller.changePassword),
  );
  router.put(
    "/auth/profile",
    middleware.attachShopAuth,
    middleware.requireShopAuth,
    middleware.requirePasswordChanged,
    middleware.requirePermission(PERMISSIONS.MANAGE_PROFILE),
    asyncHandler(controller.updateProfile),
  );
  router.put(
    "/auth/company-logo",
    middleware.attachShopAuth,
    middleware.requireShopAuth,
    middleware.requirePasswordChanged,
    middleware.requireActiveEmployee,
    asyncHandler(controller.updateCompanyLogo),
  );
  router.get(
    "/employees",
    middleware.attachShopAuth,
    middleware.requireShopAuth,
    middleware.requirePasswordChanged,
    middleware.requirePermission(PERMISSIONS.MANAGE_EMPLOYEES),
    asyncHandler(controller.listEmployees),
  );
  router.post(
    "/employees",
    middleware.attachShopAuth,
    middleware.requireShopAuth,
    middleware.requirePasswordChanged,
    middleware.requirePermission(PERMISSIONS.MANAGE_EMPLOYEES),
    asyncHandler(controller.createEmployee),
  );
  router.put(
    "/employees/:id",
    middleware.attachShopAuth,
    middleware.requireShopAuth,
    middleware.requirePasswordChanged,
    middleware.requirePermission(PERMISSIONS.MANAGE_EMPLOYEES),
    asyncHandler(controller.updateEmployee),
  );
  router.put(
    "/groups/admin/manage-employees",
    middleware.attachShopAuth,
    middleware.requireShopAuth,
    middleware.requirePasswordChanged,
    middleware.requirePermission(PERMISSIONS.MANAGE_EMPLOYEES),
    asyncHandler(controller.setAdminEmployeePermission),
  );
  return router;
}

export function createPlatformRouter(controller, middleware) {
  const router = Router();
  router.post("/platform/login", asyncHandler(controller.platformLogin));
  router.post("/platform/logout", middleware.attachPlatformAuth, asyncHandler(controller.platformLogout));
  router.get(
    "/platform/me",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.platformMe),
  );
  router.get(
    "/platform/metrics",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.platformMetrics),
  );
  router.get(
    "/platform/companies",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.listCompanies),
  );
  router.post(
    "/platform/companies",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.createCompany),
  );
  router.get(
    "/platform/companies/:id",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.getCompany),
  );
  router.put(
    "/platform/companies/:id",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.updateCompany),
  );
  router.get(
    "/platform/employees",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.listPlatformEmployees),
  );
  router.post(
    "/platform/employees",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.createPlatformEmployee),
  );
  router.put(
    "/platform/employees/:id",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.updatePlatformEmployee),
  );
  router.post(
    "/platform/employees/:id/reset-password",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.resetPlatformEmployeePassword),
  );
  router.post(
    "/platform/companies/:id/super-admin",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.createSuperAdmin),
  );
  router.get(
    "/platform/companies/:id/employees",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.listCompanyEmployees),
  );
  router.put(
    "/platform/companies/:id/employees/:employeeId",
    middleware.attachPlatformAuth,
    middleware.requirePlatformAuth,
    asyncHandler(controller.setEmployeeDemo),
  );
  return router;
}
