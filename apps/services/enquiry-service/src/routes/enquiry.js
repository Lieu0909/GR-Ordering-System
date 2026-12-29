import { Router } from "express";
import { asyncHandler } from "../../../utils-services/src/express/middleware.js";

export function createEnquiryRoutes(controller) {
  const router = Router();
  router.post("/", asyncHandler(controller.create));
  return router;
}
