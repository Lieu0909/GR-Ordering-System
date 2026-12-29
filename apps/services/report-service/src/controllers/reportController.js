import { requestMeta } from "../../../utils-services/src/http.js";

export function createReportController(reportService) {
  return {
    async get(req, res) {
      res.json(await reportService.run({ ...(req.query ?? {}), company_id: req.auth.companyId }, requestMeta(req)));
    },
    async exportRows(req, res) {
      res.json(
        await reportService.run(
          { ...(req.query ?? {}), company_id: req.auth.companyId, export: true },
          requestMeta(req),
          { exportAll: true },
        ),
      );
    },
  };
}
