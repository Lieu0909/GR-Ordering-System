import { Router } from "express";
import { PERMISSIONS } from "../../../auth-service/src/permissions.js";
import { asyncHandler } from "../../../utils-services/src/express/middleware.js";

export function createOrderRouter(controller, middleware) {
  const router = Router();
  router.get("/", middleware.requirePermission(PERMISSIONS.MANAGE_LISTING), asyncHandler(controller.list));
  router.get("/next-receipt", middleware.requirePermission(PERMISSIONS.MANAGE_ORDER_FORM), asyncHandler(controller.nextReceipt));
  router.get("/:id", middleware.requirePermission(PERMISSIONS.MANAGE_LISTING), asyncHandler(controller.get));
  router.post("/", middleware.requirePermission(PERMISSIONS.MANAGE_ORDER_FORM), asyncHandler(controller.create));
  router.put("/:id", middleware.requirePermission(PERMISSIONS.MANAGE_ORDER_FORM), asyncHandler(controller.update));
  router.patch("/:id/status", middleware.requirePermission(PERMISSIONS.MANAGE_LISTING), asyncHandler(controller.changeStatus));
  router.patch("/:id/payment", middleware.requirePermission(PERMISSIONS.MANAGE_LISTING), asyncHandler(controller.changePayment));
  router.delete("/:id", middleware.requirePermission(PERMISSIONS.MANAGE_LISTING), asyncHandler(controller.remove));
  return router;
}
