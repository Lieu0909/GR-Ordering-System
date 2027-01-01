ALTER TABLE app_settings
  ADD COLUMN IF NOT EXISTS default_payment_status TEXT NOT NULL DEFAULT 'UNPAID';

ALTER TABLE app_settings
  DROP CONSTRAINT IF EXISTS app_settings_default_payment_status_check;

ALTER TABLE app_settings
  ADD CONSTRAINT app_settings_default_payment_status_check
  CHECK (default_payment_status IN ('PAID', 'UNPAID'));
