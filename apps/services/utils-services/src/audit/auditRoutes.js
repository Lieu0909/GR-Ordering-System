import { Router } from "express";
import { asyncHandler } from "../express/middleware.js";

export function createAuditRouter(controller) {
  const router = Router();
  router.get("/", asyncHandler(controller.list));
  return router;
}
