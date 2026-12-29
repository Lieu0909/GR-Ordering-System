export async function getSettings(db) {
  const result = await db.query(
    `SELECT theme, language, receipt_id_mode, self_payment_confirm, updated_at
     FROM app_settings WHERE id = 1`,
  );
  return result.rows[0] ?? null;
}

export async function updateSettings(db, row) {
  const result = await db.query(
    `UPDATE app_settings
     SET theme = $1, language = $2, receipt_id_mode = $3, self_payment_confirm = $4, updated_at = NOW()
     WHERE id = 1
     RETURNING theme, language, receipt_id_mode, self_payment_confirm, updated_at`,
    [row.theme, row.language, row.receipt_id_mode, row.self_payment_confirm],
  );
  return result.rows[0];
}
