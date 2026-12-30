import assert from "node:assert/strict";
import test from "node:test";
import { withTransaction } from "../utils-services/src/db/transaction.js";
import { createWorkerDb, runWithWorkerClient } from "../utils-services/src/db/workerDb.js";
import { applyWorkerEnv, hyperdriveConnectionString } from "../worker/env.js";

test("createWorkerDb uses the request-scoped client", async () => {
  const queries = [];
  const client = {
    async query(sql, params) {
      queries.push({ sql, params });
      return { rows: [{ ok: true }], rowCount: 1 };
    },
  };
  const db = createWorkerDb();

  await assert.rejects(() => db.query("SELECT 1"), /No database client is bound/);

  const result = await runWithWorkerClient(client, () => db.query("SELECT $1", [1]));
  assert.equal(result.rows[0].ok, true);
  assert.deepEqual(queries, [{ sql: "SELECT $1", params: [1] }]);
});

test("worker transactions reuse the same request client", async () => {
  const statements = [];
  const client = {
    async query(sql) {
      statements.push(sql);
      return { rows: [], rowCount: 0 };
    },
  };
  const db = createWorkerDb();

  const value = await runWithWorkerClient(client, () =>
    withTransaction(db, async (tx) => {
      await tx.query("INSERT INTO example DEFAULT VALUES");
      return "saved";
    }),
  );

  assert.equal(value, "saved");
  assert.deepEqual(statements, ["BEGIN", "INSERT INTO example DEFAULT VALUES", "COMMIT"]);
});

test("applyWorkerEnv copies string bindings onto process.env", () => {
  const original = process.env.AUTH_SECRET;
  try {
    applyWorkerEnv({
      AUTH_SECRET: "worker-secret",
      HYPERDRIVE: { connectionString: "postgres://example" },
    });
    assert.equal(process.env.AUTH_SECRET, "worker-secret");
    assert.equal(
      hyperdriveConnectionString({ HYPERDRIVE: { connectionString: "postgres://hyperdrive" } }),
      "postgres://hyperdrive",
    );
    assert.equal(hyperdriveConnectionString({}), "");
  } finally {
    if (original === undefined) {
      delete process.env.AUTH_SECRET;
    } else {
      process.env.AUTH_SECRET = original;
    }
  }
});
