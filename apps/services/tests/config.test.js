import assert from "node:assert/strict";
import test from "node:test";
import { getSettings } from "../utils-services/src/config.js";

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
  process.env.AUTH_STAFF_USERNAME = "local-staff";
  process.env.AUTH_STAFF_PASSWORD = "local-staff-password";
  delete process.env.AUTH_SECRET;

  assert.throws(() => getSettings(), /Missing required secret AUTH_SECRET/);
});

test("production startup fails when the staff password is missing", () => {
  process.env.NODE_ENV = "production";
  process.env.DATABASE_URL = "postgresql://example:example@localhost:5432/example";
  process.env.AUTH_SECRET = "local-auth-secret";
  process.env.AUTH_STAFF_USERNAME = "local-staff";
  delete process.env.AUTH_STAFF_PASSWORD;

  assert.throws(() => getSettings(), /Missing required secret AUTH_STAFF_PASSWORD/);
});

test("development generates a local-only AUTH_SECRET when it is missing", () => {
  process.env.NODE_ENV = "development";
  process.env.DATABASE_URL = "postgresql://example:example@localhost:5432/example";
  process.env.AUTH_STAFF_USERNAME = "local-staff";
  delete process.env.AUTH_SECRET;
  delete process.env.AUTH_STAFF_PASSWORD;

  const settings = getSettings();
  assert.equal(typeof settings.authSecret, "string");
  assert.ok(settings.authSecret.length >= 32);
  assert.equal(typeof settings.staffPassword, "string");
  assert.ok(settings.staffPassword.length >= 32);
});
