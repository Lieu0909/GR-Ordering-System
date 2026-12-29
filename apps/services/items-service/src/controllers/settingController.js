import { requestMeta } from "../../../utils-services/src/http.js";

export function createSettingController(settingService) {
  return {
    async get(_req, res) {
      res.json(await settingService.get());
    },
    async update(req, res) {
      res.json(await settingService.update(req.body ?? {}, requestMeta(req)));
    },
  };
}
