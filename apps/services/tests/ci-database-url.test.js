import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import pgConnectionString from "pg-connection-string";
import { withSupabaseTls } from "../../../scripts/ci-database-url.mjs";

const certPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../certs/supabase-ca.crt",
);

test("Supabase TLS URL keeps an unencoded certificate path and a encoded password", () => {
  const prepared = withSupabaseTls(
    "postgresql://postgres.example:p%40ss%3Aword@127.0.0.1:5432/postgres?sslmode=require&sslrootcert=%2Ftmp%2Fold.crt",
    certPath,
  );

  assert.equal(prepared.includes("%2F"), false);
  assert.equal(prepared.includes(`sslrootcert=${certPath}`), true);
  assert.equal(prepared.includes("sslmode=verify-full"), true);
  assert.equal(prepared.includes("sslmode=require"), false);
  assert.equal(prepared.includes("p%40ss%3Aword"), true);
  assert.equal(prepared.includes("p@ss:word"), false);

  const parsed = pgConnectionString.parse(prepared);
  assert.equal(parsed.password, "p@ss:word");
  assert.match(parsed.ssl.ca, /BEGIN CERTIFICATE/);
});
