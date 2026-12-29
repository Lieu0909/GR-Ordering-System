import { Router } from "express";
import { PERMISSIONS } from "../../../auth-service/src/permissions.js";
import { asyncHandler } from "../../../utils-services/src/express/middleware.js";

export function createSettingRouter(controller, middleware) {
  const router = Router();
  router.get("/", asyncHandler(controller.get));
  router.put("/", middleware.requirePermission(PERMISSIONS.MANAGE_GENERAL_SETTING), asyncHandler(controller.update));
  return router;
}
