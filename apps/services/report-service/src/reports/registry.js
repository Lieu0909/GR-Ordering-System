import { REPORT_ID } from "../../../utils-services/src/constants.js";
import * as getAllOrderReport from "./getAllOrderReport.js";

const registry = Object.freeze({
  [REPORT_ID.GET_ALL_ORDER_REPORT]: getAllOrderReport,
});

export function listReportIds() {
  return Object.keys(registry);
}

export function resolveReport(reportId) {
  const query = registry[reportId];
  if (!query) {
    const error = new Error("Unknown report");
    error.status = 400;
    error.detail = "Unknown report";
    throw error;
  }
  return query;
}

export { registry };
