import { Router } from "express";
import { asyncHandler } from "../../../utils-services/src/express/middleware.js";

export function createMenuRouter(controller) {
  const router = Router();
  router.get("/", asyncHandler(controller.list));
  router.post("/categories", asyncHandler(controller.createCategory));
  router.put("/categories/:id", asyncHandler(controller.updateCategory));
  router.delete("/categories/:id", asyncHandler(controller.deleteCategory));
  router.post("/items", asyncHandler(controller.createItem));
  router.put("/items/:id", asyncHandler(controller.updateItem));
  router.delete("/items/:id", asyncHandler(controller.deleteItem));
  router.put("/items/:id/options", asyncHandler(controller.replaceItemOptions));
  router.post("/options", asyncHandler(controller.createOption));
  router.put("/options/:id", asyncHandler(controller.updateOption));
  router.delete("/options/:id", asyncHandler(controller.deleteOption));
  return router;
}
