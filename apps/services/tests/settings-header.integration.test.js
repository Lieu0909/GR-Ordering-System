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
const TINY_JPEG =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";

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

async function createStaffSession(shop, groupCode = "STAFF") {
  const created = await request(app)
    .post("/v1/employees")
    .set("Cookie", shop.cookie)
    .send({ name: `${groupCode} User`, group_code: groupCode });
  assert.equal(created.status, 201);
  const login = await request(app).post("/v1/auth/login").send({
    company_code: shop.company.code,
    employee_id: created.body.credentials.employee_id,
    password: created.body.credentials.temporary_password,
  });
  const changed = await request(app)
    .post("/v1/auth/change-password")
    .set("Cookie", cookieHeader(login))
    .send({
      current_password: created.body.credentials.temporary_password,
      new_password: "changed-password-2",
    });
  return { cookie: cookieHeader(changed) || cookieHeader(login), employee: created.body.employee };
}

test("only a Super Admin can change the company logo", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Logo Shop", superAdminName: "Owner" });
  const staff = await createStaffSession(shop, "STAFF");

  const denied = await request(app).put("/v1/auth/company-logo").set("Cookie", staff.cookie).send({ logo: TINY_JPEG });
  assert.equal(denied.status, 403);

  const invalid = await request(app)
    .put("/v1/auth/company-logo")
    .set("Cookie", shop.cookie)
    .send({ logo: "https://example.com/logo.png" });
  assert.equal(invalid.status, 200);

  const saved = await request(app).put("/v1/auth/company-logo").set("Cookie", shop.cookie).send({ logo: TINY_JPEG });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.logo, TINY_JPEG);

  const me = await request(app).get("/v1/auth/me").set("Cookie", shop.cookie);
  assert.equal(me.body.company.logo, TINY_JPEG);

  const audit = await pool.query(
    "SELECT action, entity_type, after_data FROM audit_logs WHERE entity_type = 'company_logo' ORDER BY created_at DESC LIMIT 1",
  );
  assert.equal(audit.rows[0].action, "UPDATE");
  assert.equal(JSON.stringify(audit.rows[0].after_data).includes("data:image"), false);
});

test("role updates cannot escalate and cannot demote the last Super Admin", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Role Shop", superAdminName: "Owner" });
  const admin = await createStaffSession(shop, "ADMIN");
  await request(app).put("/v1/groups/admin/manage-employees").set("Cookie", shop.cookie).send({ granted: true });

  const staff = await request(app)
    .post("/v1/employees")
    .set("Cookie", shop.cookie)
    .send({ name: "Floor Staff", group_code: "STAFF" });
  assert.equal(staff.status, 201);

  const escalate = await request(app)
    .put(`/v1/employees/${staff.body.employee.id}`)
    .set("Cookie", admin.cookie)
    .send({ group_code: "SUPER_ADMIN" });
  assert.equal(escalate.status, 403);

  const promote = await request(app)
    .put(`/v1/employees/${staff.body.employee.id}`)
    .set("Cookie", shop.cookie)
    .send({ group_code: "MANAGER" });
  assert.equal(promote.status, 200);
  assert.equal(promote.body.group_code, "MANAGER");

  const owner = await request(app).get("/v1/auth/me").set("Cookie", shop.cookie);
  const selfChange = await request(app)
    .put(`/v1/employees/${owner.body.user.id}`)
    .set("Cookie", shop.cookie)
    .send({ group_code: "ADMIN" });
  assert.equal(selfChange.status, 400);

  const second = await request(app)
    .post("/v1/employees")
    .set("Cookie", shop.cookie)
    .send({ name: "Second Owner", group_code: "SUPER_ADMIN" });
  assert.equal(second.status, 201);
  const demoteSecond = await request(app)
    .put(`/v1/employees/${second.body.employee.id}`)
    .set("Cookie", shop.cookie)
    .send({ group_code: "ADMIN" });
  assert.equal(demoteSecond.status, 200);
});
