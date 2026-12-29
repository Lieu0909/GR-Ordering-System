import { readQuery } from "../queries.js";

export async function getSettings(db) {
  const result = await db.query(await readQuery("get_app_settings.sql"));
  return result.rows[0] ?? null;
}

export async function updateSettings(db, row) {
  const result = await db.query(await readQuery("update_app_settings.sql"), [
    row.theme,
    row.language,
    row.receipt_id_mode,
    row.self_payment_confirm,
  ]);
  return result.rows[0];
}
