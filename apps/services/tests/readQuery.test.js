import assert from "node:assert/strict";
import test from "node:test";
import { applyQueryTokens, readQuery } from "../utils-services/src/db/readQuery.js";

test("readQuery loads insert_audit_log.sql", async () => {
  const sql = await readQuery("insert_audit_log.sql");
  assert.match(sql, /INSERT INTO audit_logs/);
  assert.match(sql, /\$8/);
});

test("readQuery rejects path traversal file names", async () => {
  await assert.rejects(() => readQuery("../migrate.js"), /Invalid query file/);
  await assert.rejects(() => readQuery("queries/insert_audit_log.sql"), /Invalid query file/);
});

test("applyQueryTokens replaces report placeholders", () => {
  const sql = applyQueryTokens("SELECT 1 {{where}} LIMIT {{limit}}", {
    where: "WHERE o.status = $1",
    limit: "$2",
  });
  assert.equal(sql, "SELECT 1 WHERE o.status = $1 LIMIT $2");
});
