import { requestMeta } from "../../../utils-services/src/http.js";

export function createReportController(reportService) {
  return {
    async get(req, res) {
      res.json(await reportService.run(req.query ?? {}, requestMeta(req)));
    },
    async exportRows(req, res) {
      res.json(await reportService.run({ ...(req.query ?? {}), export: true }, requestMeta(req), { exportAll: true }));
    },
  };
}
