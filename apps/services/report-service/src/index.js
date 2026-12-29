import { createReportController } from "./controllers/reportController.js";
import { createReportRouter as createReportRoutes } from "./routes/report.js";
import { registry as reportRegistry } from "./reports/registry.js";
import { createReportService } from "./services/reportService.js";

export function createReportRouter({ db, auditLogService, reportRegistry: registry = reportRegistry }) {
  const reportService = createReportService(db, registry, auditLogService);
  return createReportRoutes(createReportController(reportService));
}

export { reportRegistry };
export { createReportService } from "./services/reportService.js";
export { listReportIds, resolveReport, registry } from "./reports/registry.js";
