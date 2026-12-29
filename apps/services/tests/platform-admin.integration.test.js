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

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
dotenv.config({ path: path.join(repoRoot, ".env") });
dotenv.config({ path: path.join(repoRoot, ".env.example") });

const databaseUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;

async function connectTestDatabase() {
  if (!databaseUrl) {
    return { pool: null, skipReason: "TEST_DATABASE_URL or DATABASE_URL is not set" };
  }
  let pool;
  try {
    pool = createPool(databaseUrl);
    await pool.query("SELECT 1");
    await migrate(pool);
    return { pool, skipReason: null };
  } catch (error) {
    if (pool) await pool.end().catch(() => undefined);
    return { pool: null, skipReason: `PostgreSQL is unavailable (${error instanceof Error ? error.message : "failed"})` };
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

test("platform endpoints reject company sessions", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Guard Shop", superAdminName: "Owner" });
  const metrics = await request(app).get("/v1/platform/metrics").set("Cookie", shop.cookie);
  assert.equal(metrics.status, 401);
});

test("metrics count company statuses and new employees from real rows", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Metrics Shop", superAdminName: "Owner" });
  const metrics = await request(app).get("/v1/platform/metrics").set("Cookie", shop.platformCookie);
  assert.equal(metrics.status, 200);
  assert.equal(typeof metrics.body.companies.active, "number");
  assert.ok(metrics.body.companies.active >= 1);
  assert.ok(metrics.body.employees.this_week >= 1);
  assert.ok(metrics.body.employees.this_month >= 1);
});

test("companies with no login for 60 days become inactive unless suspended", integration, async () => {
  const stale = await bootstrapShop(app, { name: "Stale Shop", superAdminName: "Stale Owner" });
  const suspended = await bootstrapShop(app, { name: "Held Shop", superAdminName: "Held Owner" });
  const recent = await bootstrapShop(app, { name: "Recent Shop", superAdminName: "Recent Owner" });

  await pool.query("UPDATE companies SET created_at = NOW() - INTERVAL '61 days' WHERE id = $1", [stale.company.id]);
  await pool.query("UPDATE employees SET last_login_at = NULL, created_at = NOW() - INTERVAL '61 days' WHERE company_id = $1", [
    stale.company.id,
  ]);

  await pool.query("UPDATE companies SET status = 'SUSPENDED', created_at = NOW() - INTERVAL '61 days' WHERE id = $1", [
    suspended.company.id,
  ]);
  await pool.query("UPDATE employees SET last_login_at = NULL WHERE company_id = $1", [suspended.company.id]);

  await pool.query("UPDATE employees SET last_login_at = NOW() WHERE company_id = $1", [recent.company.id]);

  const listed = await request(app).get("/v1/platform/companies").set("Cookie", stale.platformCookie);
  assert.equal(listed.status, 200);
  const staleRow = listed.body.companies.find((row) => row.id === stale.company.id);
  const suspendedRow = listed.body.companies.find((row) => row.id === suspended.company.id);
  const recentRow = listed.body.companies.find((row) => row.id === recent.company.id);
  assert.equal(staleRow.status, "INACTIVE");
  assert.equal(suspendedRow.status, "SUSPENDED");
  assert.equal(recentRow.status, "ACTIVE");
});

test("password reset forces a change and revokes existing sessions", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Reset Shop", superAdminName: "Owner" });
  const employees = await request(app)
    .get("/v1/platform/employees")
    .query({ company_id: shop.company.id })
    .set("Cookie", shop.platformCookie);
  assert.equal(employees.status, 200);
  const owner = employees.body.employees[0];

  const reset = await request(app)
    .post(`/v1/platform/employees/${owner.id}/reset-password`)
    .set("Cookie", shop.platformCookie)
    .send({});
  assert.equal(reset.status, 200);
  assert.ok(reset.body.temporary_password);
  assert.equal(reset.body.must_change_password, true);
  assert.equal(JSON.stringify(reset.body).includes("password_hash"), false);

  const staleSession = await request(app).get("/v1/auth/me").set("Cookie", shop.cookie);
  assert.equal(staleSession.status, 401);

  const login = await request(app).post("/v1/auth/login").send({
    company_code: shop.company.code,
    employee_id: owner.employee_id,
    password: reset.body.temporary_password,
  });
  assert.equal(login.status, 200);
  assert.equal(login.body.must_change_password, true);

  const blocked = await request(app).get("/v1/menu").set("Cookie", cookieHeader(login));
  assert.equal(blocked.status, 403);
});

test("only active employees of active companies can use the POS", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Status Shop", superAdminName: "Owner" });
  const created = await request(app)
    .post("/v1/platform/employees")
    .set("Cookie", shop.platformCookie)
    .send({
      company_id: shop.company.id,
      name: "Invited Staff",
      group_code: "STAFF",
      status: "INVITED",
    });
  assert.equal(created.status, 201);

  const invitedLogin = await request(app).post("/v1/auth/login").send({
    company_code: created.body.credentials.company_code,
    employee_id: created.body.credentials.employee_id,
    password: created.body.credentials.temporary_password,
  });
  assert.equal(invitedLogin.status, 200);
  const invitedMenu = await request(app).get("/v1/menu").set("Cookie", cookieHeader(invitedLogin));
  assert.equal(invitedMenu.status, 403);

  await request(app)
    .put(`/v1/platform/employees/${created.body.employee.id}`)
    .set("Cookie", shop.platformCookie)
    .send({ status: "SUSPENDED" });
  const suspendedLogin = await request(app).post("/v1/auth/login").send({
    company_code: created.body.credentials.company_code,
    employee_id: created.body.credentials.employee_id,
    password: created.body.credentials.temporary_password,
  });
  assert.equal(suspendedLogin.status, 401);
});
