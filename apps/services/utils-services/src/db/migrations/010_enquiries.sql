-- GDigital contact-form enquiries. SMTP delivery is optional; every submission is stored here.
CREATE TABLE enquiries (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  remarks TEXT NOT NULL DEFAULT '',
  ip_address TEXT,
  user_agent TEXT,
  company_id BIGINT REFERENCES companies (id) ON DELETE SET NULL,
  employee_pk BIGINT REFERENCES employees (id) ON DELETE SET NULL,
  emailed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX enquiries_ip_created_idx ON enquiries (ip_address, created_at);
CREATE INDEX enquiries_created_idx ON enquiries (created_at);
