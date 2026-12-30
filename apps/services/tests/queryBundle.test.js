import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { bundledQueries } from "../worker/bundledQueries.generated.js";
import {
  QUERY_DIR_MARKERS,
  clearBundledQueries,
  getBundledQuery,
  registerBundledQueries,
} from "../utils-services/src/db/queryBundle.js";
import { createReadQuery } from "../utils-services/src/db/readQuery.js";

const servicesRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test.afterEach(() => {
  clearBundledQueries();
});

test("bundled SQL matches every runtime .sql query file", async () => {
  const expectedKeys = [];

  for (const marker of QUERY_DIR_MARKERS) {
    const directory = path.join(servicesRoot, marker);
    const files = (await readdir(directory)).filter((file) => file.endsWith(".sql")).sort();
    assert.ok(files.length > 0, `${marker} should contain .sql files`);
    for (const file of files) {
      const key = `${marker}/${file}`;
      expectedKeys.push(key);
      const diskSql = (await readFile(path.join(directory, file), "utf8")).trim();
      assert.equal(bundledQueries[key], diskSql);
    }
  }

  assert.deepEqual(Object.keys(bundledQueries).sort(), expectedKeys.sort());
});

test("readQuery uses the bundled SQL map when it is registered", async () => {
  registerBundledQueries({
    "utils-services/src/db/queries/check_database.sql": "SELECT 1 AS bundled",
  });

  const readQuery = createReadQuery(path.join(servicesRoot, "utils-services/src/db/queries"));
  assert.equal(await readQuery("check_database.sql"), "SELECT 1 AS bundled");
  assert.equal(
    getBundledQuery(path.join(servicesRoot, "utils-services/src/db/queries"), "check_database.sql"),
    "SELECT 1 AS bundled",
  );
});

test("bundled SQL can be resolved after Wrangler rewrites the queries directory", async () => {
  registerBundledQueries({
    "auth-service/src/queries/upsert_platform_admin.sql": "INSERT INTO platform_admins DEFAULT VALUES",
  });

  assert.equal(
    getBundledQuery("/bundle/queries", "upsert_platform_admin.sql"),
    "INSERT INTO platform_admins DEFAULT VALUES",
  );
});

test("runtime SQL query file names stay unique", async () => {
  const names = new Map();
  for (const marker of QUERY_DIR_MARKERS) {
    const directory = path.join(servicesRoot, marker);
    const files = (await readdir(directory)).filter((file) => file.endsWith(".sql"));
    for (const file of files) {
      const previous = names.get(file);
      assert.equal(previous, undefined, `${file} is duplicated in ${previous} and ${marker}`);
      names.set(file, marker);
    }
  }
});

test("readQuery still loads SQL from disk when no bundle is registered", async () => {
  const readQuery = createReadQuery(path.join(servicesRoot, "utils-services/src/db/queries"));
  const sql = await readQuery("check_database.sql");
  assert.match(sql, /SELECT 1/);
});
