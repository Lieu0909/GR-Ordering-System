import { Router } from "express";
import {
  createAuthController,
  createAuthMiddleware,
  createAuthRouter,
  createAuthService,
  createPlatformRouter,
  PERMISSIONS,
} from "./auth-service/src/index.js";
import { createEnquiryRouter } from "./enquiry-service/src/index.js";
import { createItemsRouter } from "./items-service/src/index.js";
import { createReportRouter, reportRegistry as defaultReportRegistry } from "./report-service/src/index.js";
import { createAuditController } from "./utils-services/src/audit/auditController.js";
import { createAuditRouter } from "./utils-services/src/audit/auditRoutes.js";
import { SHOP_NAME } from "./utils-services/src/constants.js";
import { checkDatabase } from "./utils-services/src/db/pool.js";
import { createApp } from "./utils-services/src/express/app.js";
import { asyncHandler } from "./utils-services/src/express/middleware.js";

export function createV1Router({
  db,
  auditLogService,
  settings,
  reportRegistry = defaultReportRegistry,
}) {
  const v1 = Router();
  const authService = createAuthService(db, settings || {}, auditLogService);
  const middleware = createAuthMiddleware(authService, settings || {});
  const authController = createAuthController(authService);

  v1.get(
    "/health",
    asyncHandler(async (_req, res) => {
      await checkDatabase(db);
      res.json({
        status: "ok",
        database: "up",
        shop_name: SHOP_NAME,
      });
    }),
  );

  v1.use(createAuthRouter(authController, middleware));
  v1.use(createPlatformRouter(authController, middleware));

  const shop = Router();
  shop.use(
    middleware.attachShopAuth,
    middleware.requireShopAuth,
    middleware.requirePasswordChanged,
    middleware.requireActiveEmployee,
  );
  shop.use(createItemsRouter({ db, auditLogService, middleware }));
  shop.use("/enquiries", createEnquiryRouter({ db, settings }));
  shop.use(
    "/reports",
    middleware.requirePermission(PERMISSIONS.MANAGE_REPORT),
    createReportRouter({ db, auditLogService, reportRegistry }),
  );
  shop.use("/audit-logs", createAuditRouter(createAuditController(db)));
  v1.use(shop);

  v1.locals = v1.locals || {};
  return { router: v1, authService };
}

export function createPosApp({ db, auditLogService, settings, reportRegistry = defaultReportRegistry }) {
  const { router: v1, authService } = createV1Router({ db, auditLogService, settings, reportRegistry });
  const app = createApp({ db, auditLogService, settings, v1 });
  app.locals.authService = authService;
  return app;
}
