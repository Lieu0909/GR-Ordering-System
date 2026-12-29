import { Router } from "express";
import { asyncHandler } from "../../../utils-services/src/express/middleware.js";

export function createReportRouter(controller) {
  const router = Router();
  router.get("/", asyncHandler(controller.get));
  router.get("/export", asyncHandler(controller.exportRows));
  return router;
}
