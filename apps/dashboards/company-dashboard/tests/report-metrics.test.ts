import assert from "node:assert/strict";
import test from "node:test";
import { summarize } from "../src/api/report.ts";
import { FIXTURE_CATEGORIES, FIXTURE_ITEMS, fixtureOrders } from "./fixtures.ts";
import { isUtcInLocalDateTimeRange, localDateAndTimeToUtcIso, shopRangeForPreset } from "../src/utils/date.ts";
import { resolveInlineEditAction, shouldCommitInlineEdit } from "../src/utils/inlineEdit.ts";
import { aggregateCategoryQuantities, aggregateMenuItemQuantities } from "../src/utils/reportMetrics.ts";

test("aggregates item and category quantities from the filtered orders", () => {
  const orders = fixtureOrders();
  const items = aggregateMenuItemQuantities(orders, FIXTURE_ITEMS, "zh");
  const categories = aggregateCategoryQuantities(orders, FIXTURE_ITEMS, FIXTURE_CATEGORIES, "zh");

  assert.equal(items.find((entry) => entry.id === "21")?.quantity, 1);
  assert.equal(items.find((entry) => entry.id === "22")?.name, "例汤");
  assert.equal(items.find((entry) => entry.id === "22")?.quantity, 2);
  assert.equal(categories.find((entry) => entry.id === "1")?.quantity, 1);
  assert.equal(categories.find((entry) => entry.id === "2")?.quantity, 2);
});

test("report datetime filters compare local pickup time converted from UTC", () => {
  const pickup = localDateAndTimeToUtcIso("2026-12-29", "11:30");
  assert.equal(isUtcInLocalDateTimeRange(pickup, "2026-12-29T11:00", "2026-12-29T12:00"), true);
  assert.equal(isUtcInLocalDateTimeRange(pickup, "2026-12-29T11:45", "2026-12-29T12:00"), false);
  assert.equal(isUtcInLocalDateTimeRange(pickup, "2026-12-29", "2026-12-29"), true);
});

test("summarize counts paid and unpaid rows", () => {
  const totals = summarize([
    {
      id: "1",
      receipt_id: "O1",
      pickup_at: "2026-12-29T03:30:00.000Z",
      pickup_date: "2026-12-29",
      pickup_time: "11:30",
      order: "",
      items: [],
      sum_total: 10,
      payment_status: "PAID",
      status: "PRE_ORDER",
    },
  ]);
  assert.equal(totals.orders, 1);
  assert.equal(totals.paid, 1);
});

test("this month quick range covers the shop calendar month", () => {
  const range = shopRangeForPreset("this_month", new Date("2026-12-29T04:00:00.000Z"));
  assert.equal(range.from, "2026-12-01T00:00");
  assert.equal(range.to, "2026-12-31T23:59");
});

test("this week quick range starts on Monday in the shop timezone", () => {
  const range = shopRangeForPreset("this_week", new Date("2026-12-29T04:00:00.000Z"));
  assert.equal(range.from, "2026-12-28T00:00");
  assert.equal(range.to, "2027-01-03T23:59");
});

test("inline edit saves on enter or blur and cancels on escape", () => {
  assert.equal(resolveInlineEditAction("enter"), "save");
  assert.equal(resolveInlineEditAction("blur"), "save");
  assert.equal(resolveInlineEditAction("escape"), "cancel");
  assert.equal(shouldCommitInlineEdit("New name", "Old name"), true);
  assert.equal(shouldCommitInlineEdit("  Old name  ", "Old name"), false);
});
