import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { migrate } from "./migrate.js";
import { createPool } from "./pool.js";

dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config();

export async function resetBusinessData(pool) {
  await migrate(pool);
  await pool.query(`
    TRUNCATE TABLE
      pre_order_items,
      pre_orders,
      menu_item_weights,
      menu_item_options,
      menu_items,
      menu_options,
      menu_categories,
      audit_logs
    RESTART IDENTITY CASCADE
  `);
  await pool.query(`UPDATE receipt_sequences SET next_value = 100000 WHERE name = 'pre_order'`);
  await pool.query(`
    UPDATE app_settings
    SET theme = 'light', language = 'zh', receipt_id_mode = 'AUTO', self_payment_confirm = TRUE, updated_at = NOW()
    WHERE id = 1
  `);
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
