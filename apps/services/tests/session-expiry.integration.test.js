import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import request from "supertest";
import { createPosApp } from "../createPosApp.js";
import { SESSION_EXPIRED_CODE, SESSION_TTL_SECONDS } from "../auth-service/src/permissions.js";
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

test.after(async () => {
  if (pool) await pool.end();
});

function createClockApp(clock) {
  return createPosApp({
    db: pool,
    auditLogService: createAuditLogService(pool),
    settings: { ...TEST_SETTINGS, now: () => clock.now },
  });
}

test("shop and platform login cookies last three hours", integration, async () => {
  const clock = { now: Date.UTC(2026, 5, 1, 0, 0, 0) };
  const app = createClockApp(clock);
  const shop = await bootstrapShop(app, { name: "TTL Shop", superAdminName: "Owner" });

  const shopLogin = await request(app).post("/v1/auth/login").send({
    employee_id: shop.credentials.employee_id,
    password: shop.password,
  });
  assert.equal(shopLogin.status, 200);
  assert.match(String(shopLogin.headers["set-cookie"]), new RegExp(`Max-Age=${SESSION_TTL_SECONDS}`));

  const platformLogin = await request(app).post("/v1/platform/login").send({
    username: TEST_SETTINGS.platformAdminUsername,
    password: TEST_SETTINGS.platformAdminPassword,
  });
  assert.equal(platformLogin.status, 200);
  assert.match(String(platformLogin.headers["set-cookie"]), new RegExp(`Max-Age=${SESSION_TTL_SECONDS}`));

  const expires = await pool.query(
    `SELECT actor_type, expires_at
     FROM auth_sessions
     ORDER BY created_at DESC
     LIMIT 2`,
  );
  assert.equal(expires.rows.length, 2);
  for (const row of expires.rows) {
    const ttlMs = new Date(row.expires_at).getTime() - clock.now;
    assert.ok(Math.abs(ttlMs - SESSION_TTL_SECONDS * 1000) < 2000, `${row.actor_type} ttl ${ttlMs}`);
  }
});

test("expired shop and platform sessions return SESSION_EXPIRED even if the cookie is still sent", integration, async () => {
  const clock = { now: Date.UTC(2026, 5, 2, 0, 0, 0) };
  const app = createClockApp(clock);
  const shop = await bootstrapShop(app, { name: "Expiry Shop", superAdminName: "Owner" });

  const stillValid = await request(app).get("/v1/auth/me").set("Cookie", shop.cookie);
  assert.equal(stillValid.status, 200);

  clock.now += (SESSION_TTL_SECONDS - 1) * 1000;
  const almostExpired = await request(app).get("/v1/auth/me").set("Cookie", shop.cookie);
  assert.equal(almostExpired.status, 200);
  const platformAlmost = await request(app).get("/v1/platform/me").set("Cookie", shop.platformCookie);
  assert.equal(platformAlmost.status, 200);

  clock.now += 2 * 1000;
  const shopExpired = await request(app).get("/v1/auth/me").set("Cookie", shop.cookie);
  assert.equal(shopExpired.status, 401);
  assert.equal(shopExpired.body.code, SESSION_EXPIRED_CODE);
  assert.match(shopExpired.body.detail, /session has expired/i);
  assert.match(String(shopExpired.headers["set-cookie"]), /Max-Age=0/);

  const menuExpired = await request(app).get("/v1/menu").set("Cookie", shop.cookie);
  assert.equal(menuExpired.status, 401);

  const platformExpired = await request(app).get("/v1/platform/me").set("Cookie", shop.platformCookie);
  assert.equal(platformExpired.status, 401);
  assert.equal(platformExpired.body.code, SESSION_EXPIRED_CODE);
  assert.match(String(platformExpired.headers["set-cookie"]), /Max-Age=0/);
});

test("anonymous requests stay 401 without SESSION_EXPIRED", integration, async () => {
  const clock = { now: Date.now() };
  const app = createClockApp(clock);
  const anonymous = await request(app).get("/v1/auth/me");
  assert.equal(anonymous.status, 401);
  assert.equal(anonymous.body.code, undefined);
});
