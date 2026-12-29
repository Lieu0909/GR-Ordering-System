UPDATE app_settings
SET theme = 'light', language = 'zh', receipt_id_mode = 'AUTO', self_payment_confirm = TRUE, updated_at = NOW()
WHERE id = 1
