import assert from "node:assert/strict";
import test from "node:test";
import request from "supertest";
import { createApp } from "../utils-services/src/express/app.js";

function createTestApp({ dbHealthy = true } = {}) {
  const db = {
    async query() {
      if (!dbHealthy) {
        throw new Error("connection refused");
      }
      return { rows: [{ "?column?": 1 }], rowCount: 1 };
    },
  };

  return createApp({
    db,
    auditLogService: { write: async () => ({}) },
    settings: { corsOrigins: "http://localhost:2000" },
    reportRegistry: {},
  });
}

test("GET /health reports database connectivity", async () => {
  const response = await request(createTestApp()).get("/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
  assert.equal(response.body.database, "up");
});

test("GET /health returns 503 when the database is down", async () => {
  const response = await request(createTestApp({ dbHealthy: false })).get("/health");
  assert.equal(response.status, 503);
  assert.equal(response.body.detail, "Database unavailable");
});

test("GET /v1/health is available through the versioned API", async () => {
  const response = await request(createTestApp()).get("/v1/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
});

test("unknown routes return { detail }", async () => {
  const response = await request(createTestApp()).get("/missing");
  assert.equal(response.status, 404);
  assert.equal(response.body.detail, "Not found");
});
