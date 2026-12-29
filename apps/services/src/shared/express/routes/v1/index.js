import { Router } from "express";
import { SHOP_NAME } from "../../../../../utils-services/src/constants.js";
import { checkDatabase } from "../../../../../utils-services/src/db/pool.js";
import { asyncHandler } from "../../../../../utils-services/src/express/middleware.js";
import { createAuditController } from "../../../../internal/express.controller/auditController.js";
import { createMenuController } from "../../../../internal/express.controller/menuController.js";
import { createOrderController } from "../../../../internal/express.controller/orderController.js";
import { createReportController } from "../../../../internal/express.controller/reportController.js";
import { createSettingController } from "../../../../internal/express.controller/settingController.js";
import { createAuditRouter } from "../../../../internal/express.routes/audit.js";
import { createMenuRouter } from "../../../../internal/express.routes/menu.js";
import { createOrderRouter } from "../../../../internal/express.routes/order.js";
import { createReportRouter } from "../../../../internal/express.routes/report.js";
import { createSettingRouter } from "../../../../internal/express.routes/setting.js";
import { createMenuService } from "../../../../internal/service/menuService.js";
import { createOrderService } from "../../../../internal/service/orderService.js";
import { createReportService } from "../../../../internal/service/reportService.js";
import { createSettingService } from "../../../../internal/service/settingService.js";

const router = Router();

router.get(
  "/health",
  asyncHandler(async (req, res) => {
    await checkDatabase(req.app.locals.db);
    res.json({
      status: "ok",
      database: "up",
      shop_name: SHOP_NAME,
    });
  }),
);

router.use((req, _res, next) => {
  if (!req.app.locals.services) {
    const db = req.app.locals.db;
    const auditLogService = req.app.locals.auditLogService;
    const reportRegistry = req.app.locals.reportRegistry;
    req.app.locals.services = {
      menu: createMenuService(db, auditLogService),
      orders: createOrderService(db, auditLogService),
      settings: createSettingService(db, auditLogService),
      reports: createReportService(db, reportRegistry, auditLogService),
    };
  }
  next();
});

router.use("/menu", (req, res, next) => {
  const menu = createMenuRouter(createMenuController(req.app.locals.services.menu));
  return menu(req, res, next);
});
router.use("/orders", (req, res, next) => {
  const orders = createOrderRouter(createOrderController(req.app.locals.services.orders));
  return orders(req, res, next);
});
router.use("/settings", (req, res, next) => {
  const settings = createSettingRouter(createSettingController(req.app.locals.services.settings));
  return settings(req, res, next);
});
router.use("/reports", (req, res, next) => {
  const reports = createReportRouter(createReportController(req.app.locals.services.reports));
  return reports(req, res, next);
});
router.use("/audit-logs", (req, res, next) => {
  const audit = createAuditRouter(createAuditController(req.app.locals.db));
  return audit(req, res, next);
});

export default router;
