import assert from "node:assert/strict";
import test from "node:test";
import { resolveSort } from "../report-service/src/reports/getAllOrderReport.js";
import { listReportIds, resolveReport } from "../report-service/src/reports/registry.js";

test("report registry only resolves whitelisted report ids", () => {
  assert.deepEqual(listReportIds(), ["GET_ALL_ORDER_REPORT"]);
  assert.equal(resolveReport("GET_ALL_ORDER_REPORT").reportId, "GET_ALL_ORDER_REPORT");
  assert.throws(() => resolveReport("DROP TABLE pre_orders"), /Unknown report/);
});

test("order report sort whitelist rejects unknown columns", () => {
  assert.equal(resolveSort("receipt_id", "asc"), "o.receipt_id ASC");
  assert.equal(resolveSort("pickup", "desc"), "o.pickup_at DESC");
  assert.throws(() => resolveSort("receipt_id;drop", "asc"), /Invalid sort/);
  assert.throws(() => resolveSort("sum", "sideways"), /Invalid sort/);
});
