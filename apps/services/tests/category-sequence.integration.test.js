import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { createPosApp } from "../createPosApp.js";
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
    console.log(`Skipping category sequence tests: ${skipReason}`);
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
    console.log(`Skipping category sequence tests: ${skipReason}`);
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

test("categories default to the end, list by sequence, and reject invalid sequence values", integration, async () => {
  const rice = await api.post("/v1/menu/categories").send({ name_en: "Rice", name_zh: "饭" });
  const drinks = await api.post("/v1/menu/categories").send({ name_en: "Drinks", name_zh: "饮料" });
  const chicken = await api.post("/v1/menu/categories").send({
    name_en: "Chicken",
    name_zh: "油鸡",
    sort_order: 1,
  });

  assert.equal(rice.status, 201);
  assert.equal(drinks.status, 201);
  assert.equal(chicken.status, 201);
  assert.equal(rice.body.sort_order, 1);
  assert.equal(drinks.body.sort_order, 2);
  assert.equal(chicken.body.sort_order, 1);

  const listed = await api.get("/v1/menu");
  assert.equal(listed.status, 200);
  assert.deepEqual(
    listed.body.categories.map((category) => category.name_en),
    ["Chicken", "Rice", "Drinks"],
  );

  const negative = await api.put(`/v1/menu/categories/${rice.body.id}`).send({ sort_order: -1 });
  assert.equal(negative.status, 400);
  assert.match(String(negative.body.detail), /non-negative integer/);

  const fraction = await api.post("/v1/menu/categories").send({
    name_en: "Soup",
    name_zh: "汤",
    sort_order: 1.5,
  });
  assert.equal(fraction.status, 400);

  const moved = await api.put(`/v1/menu/categories/${drinks.body.id}`).send({ sort_order: 0 });
  assert.equal(moved.status, 200);
  assert.equal(moved.body.sort_order, 0);

  const afterMove = await api.get("/v1/menu");
  assert.deepEqual(
    afterMove.body.categories.map((category) => category.name_en),
    ["Drinks", "Chicken", "Rice"],
  );
});

test("bulk reorder rewrites category sequence for the Pre-Order menu", integration, async () => {
  const menu = await api.get("/v1/menu");
  const ids = menu.body.categories.map((category) => category.id);
  assert.ok(ids.length >= 3);

  const reversed = [...ids].reverse();
  const reordered = await api.put("/v1/menu/categories/reorder").send({ ids: reversed });
  assert.equal(reordered.status, 200);
  assert.deepEqual(
    reordered.body.categories.map((category) => category.id),
    reversed,
  );
  assert.deepEqual(
    reordered.body.categories.map((category) => category.sort_order),
    reversed.map((_, index) => index + 1),
  );

  const listed = await api.get("/v1/menu");
  assert.deepEqual(
    listed.body.categories.map((category) => category.id),
    reversed,
  );

  const incomplete = await api.put("/v1/menu/categories/reorder").send({ ids: reversed.slice(1) });
  assert.equal(incomplete.status, 400);
});

test("menu items default to the end of their category and list by item sequence", integration, async () => {
  const menu = await api.get("/v1/menu");
  const category = menu.body.categories[0];
  assert.ok(category);

  const first = await api.post("/v1/menu/items").send({
    category_id: category.id,
    name_en: "White Rice",
    name_zh: "白饭",
    price: 2,
  });
  const second = await api.post("/v1/menu/items").send({
    category_id: category.id,
    name_en: "Fried Rice",
    name_zh: "炒饭",
    price: 6,
  });
  const pinned = await api.post("/v1/menu/items").send({
    category_id: category.id,
    name_en: "Claypot Rice",
    name_zh: "煲仔饭",
    price: 8,
    sort_order: 1,
  });

  assert.equal(first.status, 201);
  assert.equal(second.status, 201);
  assert.equal(pinned.status, 201);
  assert.equal(first.body.sort_order, 1);
  assert.equal(second.body.sort_order, 2);
  assert.equal(pinned.body.sort_order, 1);

  const listed = await api.get("/v1/menu");
  const categoryItems = listed.body.items.filter((item) => item.category_id === category.id);
  assert.deepEqual(
    categoryItems.map((item) => item.name_en),
    ["Claypot Rice", "White Rice", "Fried Rice"],
  );

  const invalid = await api.put(`/v1/menu/items/${first.body.id}`).send({ sort_order: -2 });
  assert.equal(invalid.status, 400);

  const moved = await api.put(`/v1/menu/items/${second.body.id}`).send({ sort_order: 0 });
  assert.equal(moved.status, 200);
  const afterMove = await api.get("/v1/menu");
  assert.deepEqual(
    afterMove.body.items.filter((item) => item.category_id === category.id).map((item) => item.name_en),
    ["Fried Rice", "Claypot Rice", "White Rice"],
  );

  const ids = afterMove.body.items.filter((item) => item.category_id === category.id).map((item) => item.id);
  const reversed = [...ids].reverse();
  const reordered = await api.put("/v1/menu/items/reorder").send({ category_id: category.id, ids: reversed });
  assert.equal(reordered.status, 200);
  assert.deepEqual(
    reordered.body.items.map((item) => item.id),
    reversed,
  );
});
