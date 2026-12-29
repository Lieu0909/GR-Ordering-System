import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnv } from "../loadEnv.js";
import { migrate } from "./migrate.js";
import { createPool } from "./pool.js";
import { readQuery } from "./readQuery.js";

loadEnv(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../"));

export async function resetBusinessData(pool) {
  await migrate(pool);
  await pool.query(await readQuery("truncate_business_data.sql"));
  await pool.query(await readQuery("reset_receipt_sequence.sql"));
  await pool.query(await readQuery("reset_app_settings.sql"));
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  if (!process.argv.includes("--confirm")) {
    console.error("Refusing to wipe data. This command deletes menu, orders, and audit logs.");
    console.error("Re-run with --confirm to proceed, for example:");
    console.error("  npm run reset-db --workspace=@gr/services -- --confirm");
    console.error("  docker compose exec services npm run reset-db -- --confirm");
    process.exit(1);
  }

  const pool = createPool();
  try {
    await resetBusinessData(pool);
    console.log("Business data reset. Schema and default settings were kept.");
  } finally {
    await pool.end();
  }
}
