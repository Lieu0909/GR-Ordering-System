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
import { EMPLOYEE_LIMIT_MESSAGE, EMPLOYEE_LIMIT_REACHED } from "../utils-services/src/constants.js";
import { bootstrapShop, TEST_SETTINGS } from "./helpers/authHelper.js";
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

function makeApp(settings = TEST_SETTINGS) {
  return createPosApp({
    db: pool,
    auditLogService: createAuditLogService(pool),
    settings,
  });
}

const app = pool ? makeApp() : null;

test.after(async () => {
  if (pool) await pool.end();
});

async function fillEmployees(companyId, count) {
  const group = await pool.query(
    "SELECT id FROM company_groups WHERE company_id = $1 AND code = 'STAFF'",
    [companyId],
  );
  const company = await pool.query("SELECT code FROM companies WHERE id = $1", [companyId]);
  const code = Number(company.rows[0].code);
  const existing = await pool.query("SELECT COUNT(*)::INT AS count FROM employees WHERE company_id = $1", [companyId]);
  const start = code + 1 + Number(existing.rows[0].count);
  for (let index = 0; index < count; index += 1) {
    await pool.query(
      `INSERT INTO employees (
         company_id, employee_id, name, group_id, status, password_hash, must_change_password
       ) VALUES ($1, $2, $3, $4, 'ACTIVE', 'test-hash', FALSE)`,
      [companyId, start + index, `Filled ${start + index}`, group.rows[0].id],
    );
  }
}

test("new employees receive the next ID inside the company code block", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Block Shop", superAdminName: "Block Owner" });
  assert.equal(shop.company.code % 1000, 0);
  assert.equal(shop.credentials.employee_id, shop.company.code + 1);

  const created = await request(app)
    .post("/v1/employees")
    .set("Cookie", shop.cookie)
    .send({ name: "Block Staff", group_code: "STAFF" });
  assert.equal(created.status, 201);
  assert.equal(created.body.credentials.employee_id, shop.company.code + 2);

  const platformCreated = await request(app)
    .post("/v1/platform/employees")
    .set("Cookie", shop.platformCookie)
    .send({ company_id: shop.company.id, name: "Platform Staff", group_code: "STAFF" });
  assert.equal(platformCreated.status, 201);
  assert.equal(platformCreated.body.credentials.employee_id, shop.company.code + 3);
});

test("company and platform invites fail with the same limit error when the cap is reached", integration, async () => {
  const capped = makeApp({ ...TEST_SETTINGS, maxEmployeesPerCompany: 50 });
  const shop = await bootstrapShop(capped, { name: "Cap Shop", superAdminName: "Cap Owner" });
  await fillEmployees(shop.company.id, 49);

  const companyInvite = await request(capped)
    .post("/v1/employees")
    .set("Cookie", shop.cookie)
    .send({ name: "Over Cap", group_code: "STAFF" });
  assert.equal(companyInvite.status, 409);
  assert.equal(companyInvite.body.code, EMPLOYEE_LIMIT_REACHED);
  assert.equal(companyInvite.body.detail, EMPLOYEE_LIMIT_MESSAGE);

  const platformInvite = await request(capped)
    .post("/v1/platform/employees")
    .set("Cookie", shop.platformCookie)
    .send({ company_id: shop.company.id, name: "Over Cap Platform", group_code: "STAFF" });
  assert.equal(platformInvite.status, 409);
  assert.equal(platformInvite.body.code, EMPLOYEE_LIMIT_REACHED);
  assert.equal(platformInvite.body.detail, EMPLOYEE_LIMIT_MESSAGE);
});

test("lowering the cap blocks new employees without renumbering existing IDs", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Lower Cap Shop", superAdminName: "Lower Owner" });
  await fillEmployees(shop.company.id, 2);
  const before = await pool.query(
    "SELECT employee_id FROM employees WHERE company_id = $1 ORDER BY employee_id",
    [shop.company.id],
  );

  const capped = makeApp({ ...TEST_SETTINGS, maxEmployeesPerCompany: 2 });
  const blocked = await request(capped)
    .post("/v1/employees")
    .set("Cookie", shop.cookie)
    .send({ name: "Blocked", group_code: "STAFF" });
  assert.equal(blocked.status, 409);
  assert.equal(blocked.body.code, EMPLOYEE_LIMIT_REACHED);

  const after = await pool.query(
    "SELECT employee_id FROM employees WHERE company_id = $1 ORDER BY employee_id",
    [shop.company.id],
  );
  assert.deepEqual(
    after.rows.map((row) => row.employee_id),
    before.rows.map((row) => row.employee_id),
  );
});

test("migration renumbers out-of-range employee IDs and keeps the employee UUID", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Renumber Shop", superAdminName: "Renumber Owner" });
  const employee = await pool.query(
    "SELECT id, employee_id FROM employees WHERE company_id = $1",
    [shop.company.id],
  );
  const employeePk = employee.rows[0].id;
  const originalId = Number(employee.rows[0].employee_id);

  await pool.query("ALTER TABLE employees DISABLE TRIGGER employees_employee_id_in_company_block");
  await pool.query("UPDATE employees SET employee_id = 1001 WHERE id = $1 AND employee_id <> 1001", [employeePk]);
  if (originalId === 1001) {
    await pool.query("UPDATE employees SET employee_id = 1002 WHERE id = $1", [employeePk]);
  }
  await pool.query("ALTER TABLE employees ENABLE TRIGGER employees_employee_id_in_company_block");

  await pool.query("DELETE FROM schema_migrations WHERE version = $1", ["013_employee_id_blocks.sql"]);
  await migrate(pool);

  const renumbered = await pool.query("SELECT id, employee_id FROM employees WHERE id = $1", [employeePk]);
  assert.equal(renumbered.rows[0].id, employeePk);
  assert.equal(Number(renumbered.rows[0].employee_id), shop.company.code + 1);

  await assert.rejects(
    pool.query("UPDATE employees SET employee_id = $2 WHERE id = $1", [employeePk, shop.company.code]),
    /outside company/,
  );
});
