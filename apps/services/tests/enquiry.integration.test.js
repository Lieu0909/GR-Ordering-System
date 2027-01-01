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

test("enquiry endpoint rejects anonymous submissions", integration, async () => {
  const response = await request(app).post("/v1/enquiries").send({
    name: "Alex",
    phone: "0123456789",
    remarks: "Need a demo",
  });
  assert.equal(response.status, 401);
});

test("enquiry endpoint validates, stores, and rate-limits submissions", integration, async () => {
  const shop = await bootstrapShop(app, { name: "Enquiry Shop", superAdminName: "Owner" });
  const ip = `203.0.113.${Math.floor(Math.random() * 200) + 1}`;

  const missing = await request(app)
    .post("/v1/enquiries")
    .set("Cookie", shop.cookie)
    .set("X-Forwarded-For", ip)
    .send({ phone: "0123456789" });
  assert.equal(missing.status, 400);

  const badPhone = await request(app)
    .post("/v1/enquiries")
    .set("Cookie", shop.cookie)
    .set("X-Forwarded-For", ip)
    .send({ name: "Alex", phone: "nope" });
  assert.equal(badPhone.status, 400);

  const created = await request(app)
    .post("/v1/enquiries")
    .set("Cookie", shop.cookie)
    .set("X-Forwarded-For", ip)
    .send({
      name: "Alex Tan",
      phone: "+60 12-345 6789",
      remarks: "Please customise the POS <script>alert(1)</script>",
    });
  assert.equal(created.status, 201);
  assert.equal(created.body.name, "Alex Tan");
  assert.equal(created.body.emailed, false);
  assert.ok(created.body.id);

  const stored = await pool.query("SELECT name, phone, remarks, emailed FROM enquiries WHERE id = $1", [
    created.body.id,
  ]);
  assert.equal(stored.rowCount, 1);
  assert.equal(stored.rows[0].name, "Alex Tan");
  assert.equal(stored.rows[0].emailed, false);
  assert.match(stored.rows[0].remarks, /<script>/);

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const next = await request(app)
      .post("/v1/enquiries")
      .set("Cookie", shop.cookie)
      .set("X-Forwarded-For", ip)
      .send({ name: "Alex Tan", phone: "0123456789", remarks: `Follow up ${attempt}` });
    assert.equal(next.status, 201);
  }

  const limited = await request(app)
    .post("/v1/enquiries")
    .set("Cookie", shop.cookie)
    .set("X-Forwarded-For", ip)
    .send({ name: "Alex Tan", phone: "0123456789", remarks: "One more" });
  assert.equal(limited.status, 429);
});
