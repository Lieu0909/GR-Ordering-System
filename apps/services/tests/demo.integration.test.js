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

test("login and /auth/me return is_demo false by default", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Demo Default Shop", superAdminName: "Owner" });
  const login = await request(app).post("/v1/auth/login").set("X-Forwarded-For", "198.51.100.21").send({
    company_code: shop.company.code,
    employee_id: 1001,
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

  const login = await request(app).post("/v1/auth/login").set("X-Forwarded-For", "198.51.100.22").send({
    company_code: shop.company.code,
    employee_id: 1001,
    password: shop.password,
  });
  assert.equal(login.status, 200);
  assert.equal(login.body.user.is_demo, true);

  const me = await request(app).get("/v1/auth/me").set("Cookie", cookieHeader(login));
  assert.equal(me.status, 200);
  assert.equal(me.body.user.is_demo, true);

  const unmarked = await request(app)
    .put(`/v1/platform/companies/${shop.company.id}/employees/${owner.id}`)
    .set("Cookie", shop.platformCookie)
    .send({ is_demo: false });
  assert.equal(unmarked.status, 200);
  assert.equal(unmarked.body.is_demo, false);
});
