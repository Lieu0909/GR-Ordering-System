import { Router } from "express";
import { PERMISSIONS } from "../../../auth-service/src/permissions.js";
import { asyncHandler } from "../../../utils-services/src/express/middleware.js";

export function createMenuRouter(controller, middleware) {
  const router = Router();
  const canReadMenu = (req, res, next) => {
    const permissions = req.auth?.permissions ?? [];
    if (
      permissions.includes(PERMISSIONS.MANAGE_MENU) ||
      permissions.includes(PERMISSIONS.MANAGE_ORDER_FORM) ||
      permissions.includes(PERMISSIONS.MANAGE_LISTING) ||
      permissions.includes(PERMISSIONS.MANAGE_REPORT)
    ) {
      next();
      return;
    }
    middleware.requirePermission(PERMISSIONS.MANAGE_MENU)(req, res, next);
  };

  router.get("/", canReadMenu, asyncHandler(controller.list));
  router.post("/categories", middleware.requirePermission(PERMISSIONS.MANAGE_MENU), asyncHandler(controller.createCategory));
  router.put("/categories/reorder", middleware.requirePermission(PERMISSIONS.MANAGE_MENU), asyncHandler(controller.reorderCategories));
  router.put("/categories/:id", middleware.requirePermission(PERMISSIONS.MANAGE_MENU), asyncHandler(controller.updateCategory));
  router.delete("/categories/:id", middleware.requirePermission(PERMISSIONS.MANAGE_MENU), asyncHandler(controller.deleteCategory));
  router.post("/items", middleware.requirePermission(PERMISSIONS.MANAGE_MENU), asyncHandler(controller.createItem));
  router.put("/items/reorder", middleware.requirePermission(PERMISSIONS.MANAGE_MENU), asyncHandler(controller.reorderItems));
  router.put("/items/:id", middleware.requirePermission(PERMISSIONS.MANAGE_MENU), asyncHandler(controller.updateItem));
  router.delete("/items/:id", middleware.requirePermission(PERMISSIONS.MANAGE_MENU), asyncHandler(controller.deleteItem));
  router.put("/items/:id/options", middleware.requirePermission(PERMISSIONS.MANAGE_MENU), asyncHandler(controller.replaceItemOptions));
  router.post("/options", middleware.requirePermission(PERMISSIONS.MANAGE_MENU), asyncHandler(controller.createOption));
  router.put("/options/:id", middleware.requirePermission(PERMISSIONS.MANAGE_MENU), asyncHandler(controller.updateOption));
  router.delete("/options/:id", middleware.requirePermission(PERMISSIONS.MANAGE_MENU), asyncHandler(controller.deleteOption));
  return router;
}
