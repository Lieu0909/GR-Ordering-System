-- Platform admin console: company UEN, expanded statuses, and employee last login.

ALTER TABLE companies
  ADD COLUMN IF NOT EXISTS uen TEXT NOT NULL DEFAULT '';

ALTER TABLE companies DROP CONSTRAINT IF EXISTS companies_status_check;
ALTER TABLE companies
  ADD CONSTRAINT companies_status_check CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED'));

UPDATE employees SET status = 'INACTIVE' WHERE status = 'DISABLED';

ALTER TABLE employees DROP CONSTRAINT IF EXISTS employees_status_check;
ALTER TABLE employees
  ADD CONSTRAINT employees_status_check CHECK (status IN ('INVITED', 'ACTIVE', 'INACTIVE', 'SUSPENDED'));

ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS employees_created_at_idx ON employees (created_at);
CREATE INDEX IF NOT EXISTS employees_last_login_idx ON employees (company_id, last_login_at);
