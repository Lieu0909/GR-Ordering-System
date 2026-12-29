UPDATE app_settings
SET theme = $1, language = $2, receipt_id_mode = $3, self_payment_confirm = $4, updated_at = NOW()
WHERE id = 1
RETURNING theme, language, receipt_id_mode, self_payment_confirm, updated_at
