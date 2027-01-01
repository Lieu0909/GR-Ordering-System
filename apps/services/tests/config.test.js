import assert from "node:assert/strict";
import test from "node:test";
import { getSettings } from "../utils-services/src/config.js";
import { assertEmployeeCap } from "../utils-services/src/constants.js";

const ORIGINAL_ENV = { ...process.env };

function restoreEnv() {
  for (const key of Object.keys(process.env)) {
    if (!(key in ORIGINAL_ENV)) {
      delete process.env[key];
    }
  }
  Object.assign(process.env, ORIGINAL_ENV);
}

test.afterEach(restoreEnv);

test("production startup fails when AUTH_SECRET is missing", () => {
  process.env.NODE_ENV = "production";
  process.env.DATABASE_URL = "postgresql://example:example@localhost:5432/example";
  process.env.PLATFORM_ADMIN_USERNAME = "platform";
  process.env.PLATFORM_ADMIN_PASSWORD = "local-platform-password";
  delete process.env.AUTH_SECRET;

  assert.throws(() => getSettings(), /Missing required secret AUTH_SECRET/);
});

test("production startup fails when the platform admin password is missing", () => {
  process.env.NODE_ENV = "production";
  process.env.DATABASE_URL = "postgresql://example:example@localhost:5432/example";
  process.env.AUTH_SECRET = "local-auth-secret";
  process.env.PLATFORM_ADMIN_USERNAME = "platform";
  delete process.env.PLATFORM_ADMIN_PASSWORD;

  assert.throws(() => getSettings(), /Missing required secret PLATFORM_ADMIN_PASSWORD/);
});

test("Worker settings can start without DATABASE_URL", () => {
  process.env.NODE_ENV = "development";
  delete process.env.DATABASE_URL;
  process.env.PLATFORM_ADMIN_USERNAME = "platform";
  process.env.AUTH_SECRET = "local-auth-secret";
  process.env.PLATFORM_ADMIN_PASSWORD = "local-platform-password";

  const settings = getSettings(8002, { requireDatabaseUrl: false });
  assert.equal(settings.databaseUrl, "");
  assert.equal(settings.authSecret, "local-auth-secret");
});

test("development generates a local-only AUTH_SECRET when it is missing", () => {
  process.env.NODE_ENV = "development";
  process.env.DATABASE_URL = "postgresql://example:example@localhost:5432/example";
  process.env.PLATFORM_ADMIN_USERNAME = "platform";
  delete process.env.AUTH_SECRET;
  delete process.env.PLATFORM_ADMIN_PASSWORD;

  const settings = getSettings();
  assert.equal(typeof settings.authSecret, "string");
  assert.ok(settings.authSecret.length >= 32);
  assert.equal(typeof settings.platformAdminPassword, "string");
  assert.ok(settings.platformAdminPassword.length >= 32);
  assert.equal(settings.maxEmployeesPerCompany, 1000);
});

test("employee cap must stay within the ID block size", () => {
  assert.equal(assertEmployeeCap(50), 50);
  assert.throws(() => assertEmployeeCap(1001), /MAX_EMPLOYEES_PER_COMPANY/);
});
