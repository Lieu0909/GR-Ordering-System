import { requestMeta } from "../../../utils-services/src/http.js";

export function createMenuController(menuService) {
  return {
    async list(req, res) {
      res.json(await menuService.listMenu());
    },
    async createCategory(req, res) {
      res.status(201).json(await menuService.createCategory(req.body ?? {}, requestMeta(req)));
    },
    async updateCategory(req, res) {
      res.json(await menuService.updateCategory(req.params.id, req.body ?? {}, requestMeta(req)));
    },
    async deleteCategory(req, res) {
      res.json(await menuService.deleteCategory(req.params.id, requestMeta(req)));
    },
    async createItem(req, res) {
      res.status(201).json(await menuService.createItem(req.body ?? {}, requestMeta(req)));
    },
    async updateItem(req, res) {
      res.json(await menuService.updateItem(req.params.id, req.body ?? {}, requestMeta(req)));
    },
    async deleteItem(req, res) {
      res.json(await menuService.deleteItem(req.params.id, requestMeta(req)));
    },
    async createOption(req, res) {
      res.status(201).json(await menuService.createOption(req.body ?? {}, requestMeta(req)));
    },
    async updateOption(req, res) {
      res.json(await menuService.updateOption(req.params.id, req.body ?? {}, requestMeta(req)));
    },
    async deleteOption(req, res) {
      res.json(await menuService.deleteOption(req.params.id, requestMeta(req)));
    },
    async replaceItemOptions(req, res) {
      res.json(await menuService.replaceItemOptions(req.params.id, req.body ?? {}, requestMeta(req)));
    },
  };
}
