INSERT INTO app_settings (id, company_id, theme, language, receipt_id_mode, self_payment_confirm)
VALUES (
  (SELECT COALESCE(MAX(id), 0) + 1 FROM app_settings),
  $1, 'light', 'zh', 'AUTO', TRUE
)
