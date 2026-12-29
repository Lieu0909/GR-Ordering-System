import { Router } from "express";
import { asyncHandler } from "../../../utils-services/src/express/middleware.js";

export function createOrderRouter(controller) {
  const router = Router();
  router.get("/", asyncHandler(controller.list));
  router.get("/next-receipt", asyncHandler(controller.nextReceipt));
  router.get("/:id", asyncHandler(controller.get));
  router.post("/", asyncHandler(controller.create));
  router.put("/:id", asyncHandler(controller.update));
  router.patch("/:id/status", asyncHandler(controller.changeStatus));
  router.patch("/:id/payment", asyncHandler(controller.changePayment));
  router.delete("/:id", asyncHandler(controller.remove));
  return router;
}
