import assert from "node:assert/strict";
import test from "node:test";
import { buildReportRows, filterOrdersForReport, summarize } from "../src/api/report.ts";
import { SAMPLE_CATEGORIES, SAMPLE_ITEMS, createSampleOrders } from "../src/data/sampleData.ts";
import { isUtcInLocalDateTimeRange, localDateAndTimeToUtcIso } from "../src/utils/date.ts";
import { resolveInlineEditAction, shouldCommitInlineEdit } from "../src/utils/inlineEdit.ts";
import { aggregateCategoryQuantities, aggregateMenuItemQuantities } from "../src/utils/reportMetrics.ts";

test("aggregates item and category quantities from the filtered orders", () => {
  const orders = createSampleOrders().filter((order) => order.id === "ord_1" || order.id === "ord_25");
  const items = aggregateMenuItemQuantities(orders, SAMPLE_ITEMS, "zh");
  const categories = aggregateCategoryQuantities(orders, SAMPLE_ITEMS, SAMPLE_CATEGORIES, "zh");

  assert.equal(items.find((entry) => entry.id === "item_soy")?.quantity, 1);
  assert.equal(items.find((entry) => entry.id === "item_daily_soup")?.name, "例汤");
  assert.equal(items.find((entry) => entry.id === "item_daily_soup")?.quantity, 2);
  assert.equal(categories.find((entry) => entry.id === "cat_chicken")?.quantity, 1);
  assert.equal(categories.find((entry) => entry.id === "cat_rice")?.quantity, 2);
});

test("report datetime filters compare local pickup time converted from UTC", () => {
  const pickup = localDateAndTimeToUtcIso("2026-12-29", "11:30");
  assert.equal(isUtcInLocalDateTimeRange(pickup, "2026-12-29T11:00", "2026-12-29T12:00"), true);
  assert.equal(isUtcInLocalDateTimeRange(pickup, "2026-12-29T11:45", "2026-12-29T12:00"), false);
  assert.equal(isUtcInLocalDateTimeRange(pickup, "2026-12-29", "2026-12-29"), true);
});

test("report rows and totals respect datetime, category, and status filters", () => {
  const orders = createSampleOrders();
  const filtered = filterOrdersForReport(
    {
      status: "PRE_ORDER",
      category_id: "cat_rice",
      sort_by: "pickup",
      sort_dir: "desc",
      page: 1,
      page_size: 20,
    },
    orders,
  );
  assert.ok(filtered.every((order) => order.status === "PRE_ORDER"));
  assert.ok(filtered.some((order) => order.id === "ord_25"));

  const rows = buildReportRows(
    {
      status: "PRE_ORDER",
      category_id: "cat_rice",
      sort_by: "pickup",
      sort_dir: "desc",
      page: 1,
      page_size: 50,
    },
    orders,
  );
  const totals = summarize(rows);
  assert.equal(totals.orders, rows.length);
  assert.ok(rows.some((row) => row.id === "ord_25"));
});

test("inline edit saves on enter or blur and cancels on escape", () => {
  assert.equal(resolveInlineEditAction("enter"), "save");
  assert.equal(resolveInlineEditAction("blur"), "save");
  assert.equal(resolveInlineEditAction("escape"), "cancel");
  assert.equal(shouldCommitInlineEdit("New name", "Old name"), true);
  assert.equal(shouldCommitInlineEdit("  Old name  ", "Old name"), false);
});
