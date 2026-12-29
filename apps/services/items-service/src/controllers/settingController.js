import { requestMeta } from "../../../utils-services/src/http.js";

export function createSettingController(settingService) {
  return {
    async get(req, res) {
      res.json(await settingService.get(req.auth.companyId));
    },
    async update(req, res) {
      res.json(await settingService.update(req.auth.companyId, req.body ?? {}, requestMeta(req)));
    },
  };
}
