SELECT self_payment_confirm, default_payment_status
FROM app_settings
WHERE company_id = $1
