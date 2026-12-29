import { httpError } from "../../../utils-services/src/http.js";

export function createReportService(db, reportRegistry, auditLogService) {
  return {
    async run(query, meta, { exportAll = false } = {}) {
      const reportId = query.report_id || "GET_ALL_ORDER_REPORT";
      const report = reportRegistry[reportId] || null;
      if (!report) {
        throw httpError(400, "Unknown report");
      }
      const result = await report.run(db, { ...query, export: exportAll || query.export });
      if (exportAll || query.export === true || query.export === "true") {
        await auditLogService.write({
          ...meta,
          action: "REPORT_EXPORT",
          entityType: "report",
          entityId: reportId,
          afterData: {
            filters: query,
            total: result.total,
          },
        });
      }
      return result;
    },
  };
}
