import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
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

test("POS APIs reject anonymous access", integration, async () => {
  const menu = await request(app).get("/v1/menu");
  assert.equal(menu.status, 401);
});

test("invalid UUID path params return 400 instead of a database error", integration, async () => {
  const shop = await bootstrapShop(app, { name: "UUID Shop", superAdminName: "Owner" });
  const badOrder = await request(app).get("/v1/orders/1").set("Cookie", shop.cookie);
  assert.equal(badOrder.status, 400);

  const missingOrder = await request(app)
    .get("/v1/orders/134b7e0e-e1cb-4738-9440-b05b54df3770")
    .set("Cookie", shop.cookie);
  assert.equal(missingOrder.status, 404);

  const badCompany = await request(app)
    .get("/v1/platform/companies/1/employees")
    .set("Cookie", shop.platformCookie);
  assert.equal(badCompany.status, 400);
});

test("company and platform sessions cannot use each other's APIs", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Session Split Shop", superAdminName: "Owner" });
  const platformWithShopCookie = await request(app).get("/v1/platform/me").set("Cookie", shop.cookie);
  assert.equal(platformWithShopCookie.status, 401);

  const shopWithPlatformCookie = await request(app).get("/v1/auth/me").set("Cookie", shop.platformCookie);
  assert.equal(shopWithPlatformCookie.status, 401);
});

test("platform creates a company and super admin with a one-time password", integration, async () => {
  await app.locals.authService.ensurePlatformAdmin();
  const login = await request(app).post("/v1/platform/login").send({
    username: TEST_SETTINGS.platformAdminUsername,
    password: TEST_SETTINGS.platformAdminPassword,
  });
  assert.equal(login.status, 200);
  assert.match(String(login.headers["set-cookie"]), /HttpOnly/);
  assert.match(String(login.headers["set-cookie"]), /SameSite=Lax/);

  const created = await request(app)
    .post("/v1/platform/companies")
    .set("Cookie", cookieHeader(login))
    .send({ name: "Harbour Kitchen", description: "Second shop", super_admin_name: "Grace" });
  assert.equal(created.status, 201);
  assert.equal(created.body.company.code % 1000, 0);
  assert.equal(created.body.credentials.employee_id, created.body.company.code + 1);
  assert.ok(created.body.credentials.temporary_password);
  assert.equal(created.body.super_admin.status, "INVITED");

  const shopLogin = await request(app).post("/v1/auth/login").send({
    employee_id: created.body.credentials.employee_id,
    password: created.body.credentials.temporary_password,
  });
  assert.equal(shopLogin.status, 200);
  assert.equal(shopLogin.body.must_change_password, true);
  assert.equal(shopLogin.body.company.name, "Harbour Kitchen");
  assert.equal(shopLogin.body.company.logo, "");
  const cookie = cookieHeader(shopLogin);

  const session = await request(app).get("/v1/auth/me").set("Cookie", cookie);
  assert.equal(session.status, 200);
  assert.equal(session.body.company.name, "Harbour Kitchen");
  assert.equal(typeof session.body.company.logo, "string");

  const blocked = await request(app).get("/v1/menu").set("Cookie", cookie);
  assert.equal(blocked.status, 403);

  const changed = await request(app).post("/v1/auth/change-password").set("Cookie", cookie).send({
    current_password: created.body.credentials.temporary_password,
    new_password: "owner-password-9",
  });
  assert.equal(changed.status, 200);
  assert.equal(changed.body.must_change_password, false);
  assert.equal(changed.body.user.status, "ACTIVE");
  assert.ok(changed.body.user.permissions.includes("MANAGE_EMPLOYEES"));

  const menu = await request(app).get("/v1/menu").set("Cookie", cookie);
  assert.equal(menu.status, 200);
});

test("staff cannot open employees API and tenant data stays isolated", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Tenant A", superAdminName: "Admin A" });
  const createdStaff = await request(app)
    .post("/v1/employees")
    .set("Cookie", shop.cookie)
    .send({ name: "Staff A", group_code: "STAFF" });
  assert.equal(createdStaff.status, 201);
  assert.equal(createdStaff.body.credentials.employee_id, shop.company.code + 2);

  const staffLogin = await request(app).post("/v1/auth/login").send({
    employee_id: createdStaff.body.credentials.employee_id,
    password: createdStaff.body.credentials.temporary_password,
  });
  const staffCookie = cookieHeader(staffLogin);
  await request(app).post("/v1/auth/change-password").set("Cookie", staffCookie).send({
    current_password: createdStaff.body.credentials.temporary_password,
    new_password: "staff-password-1",
  });

  const employees = await request(app).get("/v1/employees").set("Cookie", staffCookie);
  assert.equal(employees.status, 403);

  const category = await request(app)
    .post("/v1/menu/categories")
    .set("Cookie", shop.cookie)
    .send({ name_en: "Secret", name_zh: "秘密" });
  assert.equal(category.status, 201);

  const other = await bootstrapShop(app, { name: "Tenant B", superAdminName: "Admin B" });
  const otherMenu = await request(app).get("/v1/menu").set("Cookie", other.cookie);
  assert.equal(otherMenu.status, 200);
  assert.equal(otherMenu.body.categories.length, 0);
});

test("login locks after repeated failures", integration, async () => {
  const truncateSql = await readFile(
    new URL("../utils-services/src/db/queries/truncate_business_data.sql", import.meta.url),
    "utf8",
  );
  await pool.query(truncateSql);
  const shop = await bootstrapShop(app, { name: "Lock Shop", superAdminName: "Lock Owner" });
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const failed = await request(app).post("/v1/auth/login").send({
      employee_id: shop.credentials.employee_id,
      password: "wrong-password",
    });
    assert.equal(failed.status, 401);
  }
  const locked = await request(app).post("/v1/auth/login").send({
    employee_id: shop.credentials.employee_id,
    password: shop.password,
  });
  assert.equal(locked.status, 423);
});
