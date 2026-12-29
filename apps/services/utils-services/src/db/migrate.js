import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnv } from "../loadEnv.js";
import { createPool } from "./pool.js";
import { readQuery } from "./readQuery.js";

loadEnv(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../"));

const migrationsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "migrations");

const MIGRATION_LOCK_ID = 81008008;

export async function migrate(pool) {
  const locker = await pool.connect();
  try {
    await locker.query(await readQuery("lock_migrations.sql"), [MIGRATION_LOCK_ID]);
    await pool.query(await readQuery("create_schema_migrations.sql"));

    const files = (await readdir(migrationsDir))
      .filter((file) => file.endsWith(".sql"))
      .sort();

    for (const file of files) {
      const applied = await pool.query(await readQuery("select_schema_migration.sql"), [file]);
      if (applied.rowCount > 0) {
        continue;
      }

      const sql = await readFile(path.join(migrationsDir, file), "utf8");
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await client.query(sql);
        await client.query(await readQuery("insert_schema_migration.sql"), [file]);
        await client.query("COMMIT");
        console.log(`Applied migration ${file}`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    }
  } finally {
    await locker.query(await readQuery("unlock_migrations.sql"), [MIGRATION_LOCK_ID]).catch(() => undefined);
    locker.release();
  }
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const pool = createPool();
  try {
    await migrate(pool);
    console.log("Migrations complete");
  } finally {
    await pool.end();
  }
}
