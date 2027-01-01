UPDATE app_settings
SET theme = $2, language = $3, receipt_id_mode = $4, self_payment_confirm = $5, default_payment_status = $6, updated_at = NOW()
WHERE company_id = $1
RETURNING theme, language, receipt_id_mode, self_payment_confirm, default_payment_status, updated_at
