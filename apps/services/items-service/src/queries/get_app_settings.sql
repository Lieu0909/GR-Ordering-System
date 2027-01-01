SELECT theme, language, receipt_id_mode, self_payment_confirm, default_payment_status, updated_at
FROM app_settings
WHERE company_id = $1
