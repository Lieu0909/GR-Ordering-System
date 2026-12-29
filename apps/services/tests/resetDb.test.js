import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const resetScript = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../utils-services/src/db/reset.js",
);

test("reset-db refuses to wipe data without --confirm", () => {
  const result = spawnSync(process.execPath, [resetScript], {
    encoding: "utf8",
    env: { ...process.env, DATABASE_URL: "postgresql://unused:unused@127.0.0.1:1/unused" },
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Refusing to wipe data/);
  assert.match(result.stderr, /--confirm/);
});
