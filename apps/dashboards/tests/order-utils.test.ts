import assert from "node:assert/strict";
import test from "node:test";
import { filterOrders } from "../src/api/order.ts";
import { createSampleOrders } from "../src/data/sampleData.ts";
import { changeDue, formatMoney, sumItems } from "../src/utils/money.ts";
import { clampPageSize, paginate } from "../src/utils/pagination.ts";
import { formatReceiptId, isDuplicateReceipt } from "../src/utils/receipt.ts";
import { parseSidebarCollapsed } from "../src/data/localStore.ts";
import { t } from "../src/utils/i18n.ts";
import {
  collapsedOrderSummary,
  countOrderLines,
  formatOrderExport,
  formatOrderLine,
} from "../src/utils/orderLines.ts";

test("receipt ids follow O100000-YYYYMMDD", () => {
  assert.equal(formatReceiptId(100000, "2026-12-28"), "O100000-20261228");
  assert.equal(formatReceiptId(100001, "2026-12-28"), "O100001-20261228");
});

test("payment helpers calculate sum and change", () => {
  assert.equal(sumItems([{ unit_price: 12, quantity: 2 }, { unit_price: 3, quantity: 1 }]), 27);
  assert.equal(changeDue(50, 27), 23);
  assert.equal(formatMoney(12), "$12.00");
});

test("pagination clamps to max 50 and pages rows", () => {
  assert.equal(clampPageSize(80), 50);
  const page = paginate([1, 2, 3, 4, 5], 2, 2);
  assert.deepEqual(page.rows, [3, 4]);
  assert.equal(page.total, 5);
});

test("duplicate receipt detection ignores the current order", () => {
  const orders = [
    { id: "a", receipt_id: "O100000-20261228" },
    { id: "b", receipt_id: "O100001-20261228" },
  ];
  assert.equal(isDuplicateReceipt("O100000-20261228", orders), true);
  assert.equal(isDuplicateReceipt("O100000-20261228", orders, "a"), false);
});

test("listing filters by tab, archive toggle, and search", () => {
  const orders = createSampleOrders();
  const preorder = filterOrders(orders, { status: "PRE_ORDER" });
  assert.ok(preorder.every((order) => order.status === "PRE_ORDER"));
  const withArchived = filterOrders(orders, { status: "PRE_ORDER", include_archived: true });
  assert.ok(withArchived.some((order) => order.status === "ARCHIVED"));
  const searched = filterOrders(orders, { status: "ALL", include_archived: true, search: "O100000" });
  assert.ok(searched.length >= 1);
});

test("report order lines use the bullet quantity format", () => {
  assert.equal(formatOrderLine("油鸡", 2), "- 油鸡 * 2");
  const lines = [
    { name: "油鸡", quantity: 2, options: ["少豉油"], remarks: "" },
    { name: "鸡蛋", quantity: 1, options: [], remarks: "" },
  ];
  assert.equal(formatOrderExport(lines), "- 油鸡 * 2\n  - 少豉油\n- 鸡蛋 * 1");
  assert.equal(collapsedOrderSummary(lines), "- 油鸡 * 2 +1");
  assert.equal(countOrderLines(lines), 3);
});

test("sample orders include long report rows", () => {
  const orders = createSampleOrders();
  const longOrders = orders.filter((order) => order.items.length >= 5);
  assert.ok(longOrders.length >= 2);
});

test("sample orders store pickup_at as UTC ISO strings", () => {
  const orders = createSampleOrders();
  assert.ok(orders.every((order) => order.pickup_at.endsWith("Z")));
});

test("i18n switches between English and Chinese", () => {
  assert.equal(t("en", "nav.orderForm"), "Order Form");
  assert.equal(t("zh", "nav.orderForm"), "点单");
  assert.equal(t("en", "modal.duplicateBody", { receipt: "O1" }).includes("O1"), true);
  assert.equal(t("en", "header.collapseMenu"), "Collapse navigation");
  assert.equal(t("zh", "header.expandMenu"), "展开导航");
});

test("sidebar collapsed preference parses stored values", () => {
  assert.equal(parseSidebarCollapsed(null), false);
  assert.equal(parseSidebarCollapsed("0"), false);
  assert.equal(parseSidebarCollapsed("1"), true);
  assert.equal(parseSidebarCollapsed("true"), true);
});
