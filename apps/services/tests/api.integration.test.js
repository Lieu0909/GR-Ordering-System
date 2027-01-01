import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { createPosApp } from "../createPosApp.js";
import { registry as reportRegistry } from "../report-service/src/reports/registry.js";
import { createAuditLogService } from "../utils-services/src/auditLogService.js";
import { migrate } from "../utils-services/src/db/migrate.js";
import { createPool } from "../utils-services/src/db/pool.js";
import { resetBusinessData } from "../utils-services/src/db/reset.js";
import { authed, bootstrapShop, TEST_SETTINGS } from "./helpers/authHelper.js";
import { databaseUnavailableReason, skipOrFailDatabase } from "./helpers/testDatabase.js";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
dotenv.config({ path: path.join(repoRoot, ".env") });
dotenv.config({ path: path.join(repoRoot, ".env.example") });

const databaseUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;

async function connectTestDatabase() {
  if (!databaseUrl) {
    const skipReason = "TEST_DATABASE_URL or DATABASE_URL is not set";
    console.log(`Skipping API integration tests: ${skipReason}`);
    return skipOrFailDatabase(skipReason);
  }

  let pool;
  try {
    pool = createPool(databaseUrl);
    await pool.query("SELECT 1");
    await migrate(pool);
    await resetBusinessData(pool);
    return { pool, skipReason: null };
  } catch (error) {
    if (pool) {
      await pool.end().catch(() => undefined);
    }
    const skipReason = databaseUnavailableReason(error);
    console.log(`Skipping API integration tests: ${skipReason}`);
    return skipOrFailDatabase(skipReason);
  }
}

const { pool, skipReason } = await connectTestDatabase();
const integration = { skip: skipReason || false };

const app = pool
  ? createPosApp({
      db: pool,
      auditLogService: createAuditLogService(pool),
      settings: TEST_SETTINGS,
      reportRegistry,
    })
  : null;

let api = null;

if (app) {
  const shop = await bootstrapShop(app);
  api = authed(app, shop.cookie);
}

test.after(async () => {
  if (pool) await pool.end();
});

test("menu starts empty and supports bilingual CRUD", integration, async () => {
  const empty = await api.get("/v1/menu");
  assert.equal(empty.status, 200);
  assert.deepEqual(empty.body.categories, []);
  assert.deepEqual(empty.body.items, []);
  assert.deepEqual(empty.body.options, []);

  const missingName = await api.post("/v1/menu/categories").send({ name_en: "", name_zh: "" });
  assert.equal(missingName.status, 400);

  const category = await api.post("/v1/menu/categories").send({
    name_en: "Chicken",
    name_zh: "油鸡",
    sort_order: 1,
  });
  assert.equal(category.status, 201);
  assert.equal(category.body.name_zh, "油鸡");

  const option = await api.post("/v1/menu/options").send({
    name_en: "Less soy sauce",
    name_zh: "少酱油",
  });
  assert.equal(option.status, 201);

  const item = await api.post("/v1/menu/items").send({
    category_id: category.body.id,
    name_zh: "例汤",
    price: 4,
    option_ids: [option.body.id],
    image_url: "data:image/jpeg;base64,abc",
  });
  assert.equal(item.status, 201);
  assert.equal(item.body.name_en, "");
  assert.equal(item.body.name_zh, "例汤");
  assert.deepEqual(item.body.option_ids, [option.body.id]);

  const blocked = await api.delete(`/v1/menu/categories/${category.body.id}`);
  assert.equal(blocked.status, 409);
  assert.match(blocked.body.detail, /still has/);
});

test("orders calculate totals, reject duplicates, and keep lines after item delete", integration, async () => {
  const menu = await api.get("/v1/menu");
  const item = menu.body.items[0];
  const pickup = "2026-12-29T03:30:00.000Z";

  const created = await api.post("/v1/orders").send({
    receipt_id: "O100000-20261229",
    pickup_at: pickup,
    user_pay: 10,
    payment_status: "PAID",
    items: [{ menu_item_id: item.id, quantity: 2, selected_options: ["少酱油"] }],
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.sum_total, 8);
  assert.equal(created.body.change_amount, 2);
  assert.equal(created.body.items[0].unit_price, 4);
  assert.equal(created.body.items[0].item_name_zh, "例汤");

  const duplicate = await api.post("/v1/orders").send({
    receipt_id: "O100000-20261229",
    pickup_at: pickup,
    items: [{ menu_item_id: item.id, quantity: 1 }],
  });
  assert.equal(duplicate.status, 409);

  const listed = await api.get("/v1/orders").query({ status: "PRE_ORDER", page: 1, page_size: 20 });
  assert.equal(listed.status, 200);
  assert.equal(listed.body.total, 1);

  const status = await api.patch(`/v1/orders/${created.body.id}/status`).send({ status: "TAKEN" });
  assert.equal(status.status, 200);
  assert.equal(status.body.status, "TAKEN");

  const deletedItem = await api.delete(`/v1/menu/items/${item.id}`);
  assert.equal(deletedItem.status, 200);

  const kept = await api.get(`/v1/orders/${created.body.id}`);
  assert.equal(kept.status, 200);
  assert.equal(kept.body.items[0].item_name_zh, "例汤");
  assert.equal(kept.body.items[0].unit_price, 4);
  assert.equal(kept.body.items[0].menu_item_id, "");
});

test("reports filter by shop timezone, paginate, export all rows, and write audit logs", integration, async () => {
  const category = await api.post("/v1/menu/categories").send({ name_en: "Rice", name_zh: "饭" });
  const item = await api.post("/v1/menu/items").send({
    category_id: category.body.id,
    name_en: "Chicken Rice",
    name_zh: "鸡饭",
    price: 7.5,
  });

  await api.post("/v1/orders").send({
    receipt_id: "O100010-20261229",
    pickup_at: "2026-12-28T16:30:00.000Z",
    payment_status: "UNPAID",
    items: [{ menu_item_id: item.body.id, quantity: 3 }],
  });

  const report = await api.get("/v1/reports").query({
    report_id: "GET_ALL_ORDER_REPORT",
    from_datetime: "2026-12-29T00:00",
    to_datetime: "2026-12-29T23:59",
    sort_by: "pickup",
    sort_dir: "desc",
    page: 1,
    page_size: 20,
  });
  assert.equal(report.status, 200);
  assert.ok(report.body.rows.some((row) => row.receipt_id === "O100010-20261229"));
  assert.equal(report.body.rows.find((row) => row.receipt_id === "O100010-20261229").pickup_date, "2026-12-29");
  assert.ok(report.body.totals.orders >= 1);
  assert.ok(report.body.metrics.items.some((metric) => metric.quantity >= 3));

  const exported = await api.get("/v1/reports/export").query({
    report_id: "GET_ALL_ORDER_REPORT",
    from_datetime: "2026-12-01T00:00",
    to_datetime: "2026-12-31T23:59",
  });
  assert.equal(exported.status, 200);
  assert.equal(exported.body.rows.length, exported.body.total);

  const settings = await api.put("/v1/settings").send({ language: "en", theme: "dark" });
  assert.equal(settings.status, 200);
  assert.equal(settings.body.language, "en");

  const audit = await api.get("/v1/audit-logs").query({ page: 1, page_size: 50 });
  assert.equal(audit.status, 200);
  assert.ok(audit.body.rows.some((row) => row.action === "REPORT_EXPORT"));
  assert.ok(audit.body.rows.some((row) => row.action === "SETTING_CHANGE"));
  assert.ok(audit.body.rows.some((row) => row.entity_type === "menu_item" && row.action === "DELETE"));
});

test("user pay cannot be below sum total on create, update, or paid status", integration, async () => {
  const category = await api.post("/v1/menu/categories").send({ name_en: "Pay", name_zh: "付款" });
  const item = await api.post("/v1/menu/items").send({
    category_id: category.body.id,
    name_en: "Soup",
    name_zh: "汤",
    price: 10,
  });
  const pickup = "2026-12-29T04:00:00.000Z";

  const unpaidEmpty = await api.post("/v1/orders").send({
    receipt_id: "O100020-20261229",
    pickup_at: pickup,
    payment_status: "UNPAID",
    items: [{ menu_item_id: item.body.id, quantity: 1 }],
  });
  assert.equal(unpaidEmpty.status, 201);
  assert.equal(unpaidEmpty.body.user_pay, null);

  const below = await api.post("/v1/orders").send({
    receipt_id: "O100021-20261229",
    pickup_at: pickup,
    user_pay: 4,
    payment_status: "UNPAID",
    items: [{ menu_item_id: item.body.id, quantity: 1 }],
  });
  assert.equal(below.status, 400);
  assert.match(below.body.detail, /cannot be less than Sum Total/);

  const paidEmpty = await api.post("/v1/orders").send({
    receipt_id: "O100022-20261229",
    pickup_at: pickup,
    payment_status: "PAID",
    items: [{ menu_item_id: item.body.id, quantity: 1 }],
  });
  assert.equal(paidEmpty.status, 400);

  const paidBelow = await api.post("/v1/orders").send({
    receipt_id: "O100023-20261229",
    pickup_at: pickup,
    user_pay: 9,
    payment_status: "PAID",
    items: [{ menu_item_id: item.body.id, quantity: 1 }],
  });
  assert.equal(paidBelow.status, 400);

  const updated = await api.put(`/v1/orders/${unpaidEmpty.body.id}`).send({
    user_pay: 3,
    items: [{ menu_item_id: item.body.id, quantity: 1 }],
  });
  assert.equal(updated.status, 400);

  const markedPaid = await api.patch(`/v1/orders/${unpaidEmpty.body.id}/payment`).send({ payment_status: "PAID" });
  assert.equal(markedPaid.status, 400);
});

test("weighted items keep one weight, use the item price, and snapshot kg on the order line", integration, async () => {
  const category = await api.post("/v1/menu/categories").send({ name_en: "Roast", name_zh: "烧味" });
  const missingWeight = await api.post("/v1/menu/items").send({
    category_id: category.body.id,
    name_en: "Roasted Pork",
    name_zh: "烧肉",
    price: 38,
    weights_enabled: true,
  });
  assert.equal(missingWeight.status, 400);

  const item = await api.post("/v1/menu/items").send({
    category_id: category.body.id,
    name_en: "Roasted Pork (0.5kg)",
    name_zh: "烧肉（0.5kg）",
    price: 38,
    weights_enabled: true,
    weight_kg: 0.5,
  });
  assert.equal(item.status, 201);
  assert.equal(item.body.weights_enabled, true);
  assert.equal(item.body.weight_kg, 0.5);
  assert.equal(item.body.weight_unit, "kg");
  assert.equal(item.body.name_en, "Roasted Pork");
  assert.equal(item.body.name_zh, "烧肉");

  const created = await api.post("/v1/orders").send({
    receipt_id: "O100032-20261229",
    pickup_at: "2026-12-29T04:00:00.000Z",
    items: [{ menu_item_id: item.body.id, quantity: 2 }],
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.sum_total, 76);
  assert.equal(created.body.items[0].unit_price, 38);
  assert.equal(created.body.items[0].weight_kg, 0.5);
  assert.equal(created.body.items[0].weight_unit, "kg");
  assert.equal(created.body.items[0].item_name_en, "Roasted Pork");

  const report = await api.get("/v1/reports").query({
    report_id: "GET_ALL_ORDER_REPORT",
    from_datetime: "2026-12-29T00:00",
    to_datetime: "2026-12-29T23:59",
  });
  const metric = report.body.metrics.items.find((entry) => entry.name_en === "Roasted Pork");
  assert.equal(metric.weight_kg, 1);
  assert.equal(metric.unit_totals.kg, 1);
  assert.equal(report.body.totals.weight_kg >= 1, true);

  const piece = await api.post("/v1/menu/items").send({
    category_id: category.body.id,
    name_en: "Half Chicken",
    name_zh: "半只鸡",
    price: 28,
    weights_enabled: true,
    weight_kg: 0.5,
    weight_unit: "只",
  });
  assert.equal(piece.status, 201);
  assert.equal(piece.body.weight_unit, "只");

  const pieceOrder = await api.post("/v1/orders").send({
    receipt_id: "O100033-20261229",
    pickup_at: "2026-12-29T04:10:00.000Z",
    items: [{ menu_item_id: piece.body.id, quantity: 2 }],
  });
  assert.equal(pieceOrder.status, 201);
  assert.equal(pieceOrder.body.items[0].weight_kg, 0.5);
  assert.equal(pieceOrder.body.items[0].weight_unit, "只");

  const mixed = await api.get("/v1/reports").query({
    report_id: "GET_ALL_ORDER_REPORT",
    from_datetime: "2026-12-29T00:00",
    to_datetime: "2026-12-29T23:59",
  });
  assert.equal(mixed.body.totals.unit_totals.kg >= 1, true);
  assert.equal(mixed.body.totals.unit_totals.只, 1);
  assert.equal(mixed.body.totals.weight_kg >= 1, true);
});

test("invalid input returns 4xx", integration, async () => {
  const badPage = await api.get("/v1/orders").query({ status: "NOPE" });
  assert.equal(badPage.status, 400);
  const badReport = await api.get("/v1/reports").query({ report_id: "DROP TABLE" });
  assert.equal(badReport.status, 400);
});

test("disabled self payment confirm applies the company default payment status", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Default Pay Shop", superAdminName: "Pay Owner" });
  const shopApi = authed(app, shop.cookie);

  const initial = await shopApi.get("/v1/settings");
  assert.equal(initial.status, 200);
  assert.equal(initial.body.self_payment_confirm, true);
  assert.equal(initial.body.default_payment_status, "UNPAID");

  const invalid = await shopApi.put("/v1/settings").send({ default_payment_status: "MAYBE" });
  assert.equal(invalid.status, 400);

  const saved = await shopApi.put("/v1/settings").send({
    self_payment_confirm: false,
    default_payment_status: "PAID",
  });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.self_payment_confirm, false);
  assert.equal(saved.body.default_payment_status, "PAID");

  const category = await shopApi.post("/v1/menu/categories").send({ name_en: "Rice", name_zh: "饭" });
  const item = await shopApi.post("/v1/menu/items").send({
    category_id: category.body.id,
    name_en: "Chicken Rice",
    name_zh: "鸡饭",
    price: 12,
  });
  const created = await shopApi.post("/v1/orders").send({
    receipt_id: "O100000-20261230",
    pickup_at: "2026-12-30T04:00:00.000Z",
    user_pay: 12,
    payment_status: "UNPAID",
    items: [{ menu_item_id: item.body.id, quantity: 1 }],
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.payment_status, "PAID");
});
