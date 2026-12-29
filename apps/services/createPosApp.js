import { Router } from "express";
import { createItemsRouter } from "./items-service/src/index.js";
import { createReportRouter, reportRegistry as defaultReportRegistry } from "./report-service/src/index.js";
import { createAuditController } from "./utils-services/src/audit/auditController.js";
import { createAuditRouter } from "./utils-services/src/audit/auditRoutes.js";
import { SHOP_NAME } from "./utils-services/src/constants.js";
import { checkDatabase } from "./utils-services/src/db/pool.js";
import { createApp } from "./utils-services/src/express/app.js";
import { asyncHandler } from "./utils-services/src/express/middleware.js";

export function createV1Router({ db, auditLogService, reportRegistry = defaultReportRegistry }) {
  const v1 = Router();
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
  v1.use(createItemsRouter({ db, auditLogService }));
  v1.use("/reports", createReportRouter({ db, auditLogService, reportRegistry }));
  v1.use("/audit-logs", createAuditRouter(createAuditController(db)));
  return v1;
}

export function createPosApp({ db, auditLogService, settings, reportRegistry = defaultReportRegistry }) {
  const v1 = createV1Router({ db, auditLogService, reportRegistry });
  return createApp({ db, auditLogService, settings, v1 });
}
