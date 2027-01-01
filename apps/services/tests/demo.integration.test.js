import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import request from "supertest";
import { createPosApp } from "../createPosApp.js";
import { createAuditLogService } from "../utils-services/src/auditLogService.js";
import { migrate } from "../utils-services/src/db/migrate.js";
import { createPool } from "../utils-services/src/db/pool.js";
import { bootstrapShop, cookieHeader, TEST_SETTINGS } from "./helpers/authHelper.js";
import { databaseUnavailableReason, skipOrFailDatabase } from "./helpers/testDatabase.js";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
dotenv.config({ path: path.join(repoRoot, ".env") });
dotenv.config({ path: path.join(repoRoot, ".env.example") });

const databaseUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;

async function connectTestDatabase() {
  if (!databaseUrl) {
    return skipOrFailDatabase("TEST_DATABASE_URL or DATABASE_URL is not set");
  }
  let pool;
  try {
    pool = createPool(databaseUrl);
    await pool.query("SELECT 1");
    await migrate(pool);
    return { pool, skipReason: null };
  } catch (error) {
    if (pool) await pool.end().catch(() => undefined);
    return skipOrFailDatabase(databaseUnavailableReason(error));
  }
}

const { pool, skipReason } = await connectTestDatabase();
const integration = { skip: skipReason || false };
const app = pool
  ? createPosApp({
      db: pool,
      auditLogService: createAuditLogService(pool),
      settings: TEST_SETTINGS,
    })
  : null;

test.after(async () => {
  if (pool) await pool.end();
});

test("login and /auth/me return is_demo false by default", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Demo Default Shop", superAdminName: "Owner" });
  const login = await request(app).post("/v1/auth/login").set("X-Forwarded-For", "198.51.100.21").send({
    employee_id: shop.credentials.employee_id,
    password: shop.password,
  });
  assert.equal(login.status, 200);
  assert.equal(login.body.user.is_demo, false);

  const me = await request(app).get("/v1/auth/me").set("Cookie", cookieHeader(login));
  assert.equal(me.status, 200);
  assert.equal(me.body.user.is_demo, false);
});

test("company users cannot set is_demo and platform admin can", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Demo Flag Shop", superAdminName: "Owner" });
  const listed = await request(app).get("/v1/employees").set("Cookie", shop.cookie);
  assert.equal(listed.status, 200);
  const owner = listed.body.employees[0];
  assert.equal(owner.is_demo, false);

  const companyCreate = await request(app)
    .post("/v1/employees")
    .set("Cookie", shop.cookie)
    .send({ name: "Demo Staff", group_code: "STAFF", is_demo: true });
  assert.equal(companyCreate.status, 403);

  const companyUpdate = await request(app)
    .put(`/v1/employees/${owner.id}`)
    .set("Cookie", shop.cookie)
    .send({ is_demo: true });
  assert.equal(companyUpdate.status, 403);

  const shopCannotUsePlatform = await request(app)
    .put(`/v1/platform/companies/${shop.company.id}/employees/${owner.id}`)
    .set("Cookie", shop.cookie)
    .send({ is_demo: true });
  assert.equal(shopCannotUsePlatform.status, 401);

  const platformEmployees = await request(app)
    .get(`/v1/platform/companies/${shop.company.id}/employees`)
    .set("Cookie", shop.platformCookie);
  assert.equal(platformEmployees.status, 200);
  assert.equal(platformEmployees.body.employees[0].is_demo, false);

  const marked = await request(app)
    .put(`/v1/platform/companies/${shop.company.id}/employees/${owner.id}`)
    .set("Cookie", shop.platformCookie)
    .send({ is_demo: true });
  assert.equal(marked.status, 200);
  assert.equal(marked.body.is_demo, true);

  const me = await request(app).get("/v1/auth/me").set("Cookie", shop.cookie);
  assert.equal(me.status, 200);
  assert.equal(me.body.user.is_demo, true);

  const unmarked = await request(app)
    .put(`/v1/platform/companies/${shop.company.id}/employees/${owner.id}`)
    .set("Cookie", shop.platformCookie)
    .send({ is_demo: false });
  assert.equal(unmarked.status, 200);
  assert.equal(unmarked.body.is_demo, false);
});

async function markOwnerDemo(shop) {
  const listed = await request(app).get("/v1/employees").set("Cookie", shop.cookie);
  assert.equal(listed.status, 200);
  const owner = listed.body.employees[0];
  const marked = await request(app)
    .put(`/v1/platform/companies/${shop.company.id}/employees/${owner.id}`)
    .set("Cookie", shop.platformCookie)
    .send({ is_demo: true });
  assert.equal(marked.status, 200);
  return owner;
}

test("demo accounts can create at most 10 categories, items, and optional requests", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Demo Limit Shop", superAdminName: "Owner" });
  await markOwnerDemo(shop);

  for (let index = 1; index <= 10; index += 1) {
    const created = await request(app)
      .post("/v1/menu/categories")
      .set("Cookie", shop.cookie)
      .send({ name_en: `Category ${index}`, name_zh: `分类 ${index}` });
    assert.equal(created.status, 201);
  }
  const extraCategory = await request(app)
    .post("/v1/menu/categories")
    .set("Cookie", shop.cookie)
    .send({ name_en: "Category 11", name_zh: "分类 11" });
  assert.equal(extraCategory.status, 403);
  assert.match(String(extraCategory.body.detail), /up to 10 categories/);

  for (let index = 1; index <= 10; index += 1) {
    const created = await request(app)
      .post("/v1/menu/options")
      .set("Cookie", shop.cookie)
      .send({ name_en: `Option ${index}`, name_zh: `要求 ${index}` });
    assert.equal(created.status, 201);
  }
  const extraOption = await request(app)
    .post("/v1/menu/options")
    .set("Cookie", shop.cookie)
    .send({ name_en: "Option 11", name_zh: "要求 11" });
  assert.equal(extraOption.status, 403);
  assert.match(String(extraOption.body.detail), /up to 10 optional requests/);

  const menu = await request(app).get("/v1/menu").set("Cookie", shop.cookie);
  assert.equal(menu.status, 200);
  const categoryId = menu.body.categories[0].id;
  for (let index = 1; index <= 10; index += 1) {
    const created = await request(app)
      .post("/v1/menu/items")
      .set("Cookie", shop.cookie)
      .send({
        name_en: `Item ${index}`,
        name_zh: `菜品 ${index}`,
        category_id: categoryId,
        price: 8.5,
      });
    assert.equal(created.status, 201);
  }
  const extraItem = await request(app)
    .post("/v1/menu/items")
    .set("Cookie", shop.cookie)
    .send({
      name_en: "Item 11",
      name_zh: "菜品 11",
      category_id: categoryId,
      price: 8.5,
    });
  assert.equal(extraItem.status, 403);
  assert.match(String(extraItem.body.detail), /up to 10 menu items/);

  const renamed = await request(app)
    .put(`/v1/menu/categories/${categoryId}`)
    .set("Cookie", shop.cookie)
    .send({ name_en: "Category 1 updated", name_zh: "分类 1" });
  assert.equal(renamed.status, 200);

  const menuItemId = (await request(app).get("/v1/menu").set("Cookie", shop.cookie)).body.items[0].id;
  for (let index = 1; index <= 10; index += 1) {
    const created = await request(app)
      .post("/v1/orders")
      .set("Cookie", shop.cookie)
      .send({
        pickup_at: "2026-12-29T03:30:00.000Z",
        items: [{ menu_item_id: menuItemId, quantity: 1 }],
      });
    assert.equal(created.status, 201);
  }
  const extraOrder = await request(app)
    .post("/v1/orders")
    .set("Cookie", shop.cookie)
    .send({
      pickup_at: "2026-12-29T03:30:00.000Z",
      items: [{ menu_item_id: menuItemId, quantity: 1 }],
    });
  assert.equal(extraOrder.status, 403);
  assert.match(String(extraOrder.body.detail), /up to 10 orders/);
});

test("non-demo accounts can create more than 10 menu records", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Regular Limit Shop", superAdminName: "Owner" });
  for (let index = 1; index <= 11; index += 1) {
    const created = await request(app)
      .post("/v1/menu/categories")
      .set("Cookie", shop.cookie)
      .send({ name_en: `Category ${index}`, name_zh: `分类 ${index}` });
    assert.equal(created.status, 201);
  }
});
