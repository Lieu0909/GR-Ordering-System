import { Router } from "express";
import { createMenuController } from "./controllers/menuController.js";
import { createOrderController } from "./controllers/orderController.js";
import { createSettingController } from "./controllers/settingController.js";
import { createMenuRouter } from "./routes/menu.js";
import { createOrderRouter } from "./routes/order.js";
import { createSettingRouter } from "./routes/setting.js";
import { createMenuService } from "./services/menuService.js";
import { createOrderService } from "./services/orderService.js";
import { createSettingService } from "./services/settingService.js";

export function createItemsRouter({ db, auditLogService, middleware }) {
  const router = Router();
  const menuService = createMenuService(db, auditLogService);
  const orderService = createOrderService(db, auditLogService);
  const settingService = createSettingService(db, auditLogService);

  router.use("/menu", createMenuRouter(createMenuController(menuService), middleware));
  router.use("/orders", createOrderRouter(createOrderController(orderService), middleware));
  router.use("/settings", createSettingRouter(createSettingController(settingService), middleware));
  return router;
}

export { createMenuService } from "./services/menuService.js";
export { createOrderService, assertUserPay } from "./services/orderService.js";
export { createSettingService } from "./services/settingService.js";
