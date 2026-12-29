import { Router } from "express";
import { asyncHandler } from "../../../utils-services/src/express/middleware.js";

export function createSettingRouter(controller) {
  const router = Router();
  router.get("/", asyncHandler(controller.get));
  router.put("/", asyncHandler(controller.update));
  return router;
}
