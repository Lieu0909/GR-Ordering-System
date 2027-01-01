import { readQuery } from "../queries.js";

export async function getSettings(db, companyId) {
  const result = await db.query(await readQuery("get_app_settings.sql"), [companyId]);
  return result.rows[0] ?? null;
}

export async function updateSettings(db, companyId, row) {
  const result = await db.query(await readQuery("update_app_settings.sql"), [
    companyId,
    row.theme,
    row.language,
    row.receipt_id_mode,
    row.self_payment_confirm,
    row.default_payment_status,
  ]);
  return result.rows[0];
}
