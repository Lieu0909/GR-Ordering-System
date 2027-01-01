import { requestMeta } from "../../../utils-services/src/http.js";

export function createMenuController(menuService) {
  return {
    async list(req, res) {
      res.json(await menuService.listMenu(req.auth.companyId));
    },
    async createCategory(req, res) {
      res.status(201).json(
        await menuService.createCategory(req.auth.companyId, req.body ?? {}, requestMeta(req), Boolean(req.auth.isDemo)),
      );
    },
    async updateCategory(req, res) {
      res.json(await menuService.updateCategory(req.auth.companyId, req.params.id, req.body ?? {}, requestMeta(req)));
    },
    async reorderCategories(req, res) {
      res.json(await menuService.reorderCategories(req.auth.companyId, req.body ?? {}, requestMeta(req)));
    },
    async deleteCategory(req, res) {
      res.json(await menuService.deleteCategory(req.auth.companyId, req.params.id, requestMeta(req)));
    },
    async createItem(req, res) {
      res.status(201).json(
        await menuService.createItem(req.auth.companyId, req.body ?? {}, requestMeta(req), Boolean(req.auth.isDemo)),
      );
    },
    async updateItem(req, res) {
      res.json(await menuService.updateItem(req.auth.companyId, req.params.id, req.body ?? {}, requestMeta(req)));
    },
    async reorderItems(req, res) {
      res.json(await menuService.reorderItems(req.auth.companyId, req.body ?? {}, requestMeta(req)));
    },
    async deleteItem(req, res) {
      res.json(await menuService.deleteItem(req.auth.companyId, req.params.id, requestMeta(req)));
    },
    async createOption(req, res) {
      res.status(201).json(
        await menuService.createOption(req.auth.companyId, req.body ?? {}, requestMeta(req), Boolean(req.auth.isDemo)),
      );
    },
    async updateOption(req, res) {
      res.json(await menuService.updateOption(req.auth.companyId, req.params.id, req.body ?? {}, requestMeta(req)));
    },
    async deleteOption(req, res) {
      res.json(await menuService.deleteOption(req.auth.companyId, req.params.id, requestMeta(req)));
    },
    async replaceItemOptions(req, res) {
      res.json(
        await menuService.replaceItemOptions(req.auth.companyId, req.params.id, req.body ?? {}, requestMeta(req)),
      );
    },
  };
}
