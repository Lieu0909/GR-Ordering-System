-- Multi-tenant company auth. Existing single-shop rows move onto company 1000.

CREATE TABLE companies (
  id BIGSERIAL PRIMARY KEY,
  code INTEGER NOT NULL UNIQUE CHECK (code >= 1000 AND code % 1000 = 0),
  name TEXT NOT NULL,
  logo TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE company_groups (
  id BIGSERIAL PRIMARY KEY,
  company_id BIGINT NOT NULL REFERENCES companies (id) ON DELETE CASCADE,
  code TEXT NOT NULL CHECK (code IN ('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'STAFF')),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, code)
);

CREATE TABLE group_permissions (
  group_id BIGINT NOT NULL REFERENCES company_groups (id) ON DELETE CASCADE,
  permission TEXT NOT NULL,
  PRIMARY KEY (group_id, permission)
);

CREATE TABLE employees (
  id BIGSERIAL PRIMARY KEY,
  company_id BIGINT NOT NULL REFERENCES companies (id) ON DELETE CASCADE,
  employee_id INTEGER NOT NULL CHECK (employee_id >= 1001),
  name TEXT NOT NULL,
  profile_pic TEXT NOT NULL DEFAULT '',
  group_id BIGINT NOT NULL REFERENCES company_groups (id),
  status TEXT NOT NULL DEFAULT 'INVITED' CHECK (status IN ('INVITED', 'ACTIVE', 'DISABLED')),
  password_hash TEXT NOT NULL,
  must_change_password BOOLEAN NOT NULL DEFAULT TRUE,
  failed_login_count INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, employee_id)
);

CREATE TABLE platform_admins (
  id BIGSERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  failed_login_count INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE auth_sessions (
  id BIGSERIAL PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('EMPLOYEE', 'PLATFORM')),
  employee_pk BIGINT REFERENCES employees (id) ON DELETE CASCADE,
  platform_admin_id BIGINT REFERENCES platform_admins (id) ON DELETE CASCADE,
  company_id BIGINT REFERENCES companies (id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (actor_type = 'EMPLOYEE' AND employee_pk IS NOT NULL AND company_id IS NOT NULL AND platform_admin_id IS NULL)
    OR (actor_type = 'PLATFORM' AND platform_admin_id IS NOT NULL AND employee_pk IS NULL)
  )
);

CREATE TABLE login_attempts (
  id BIGSERIAL PRIMARY KEY,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('EMPLOYEE', 'PLATFORM')),
  identifier TEXT NOT NULL,
  ip_address TEXT,
  succeeded BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX employees_company_idx ON employees (company_id);
CREATE INDEX auth_sessions_expires_idx ON auth_sessions (expires_at);
CREATE INDEX login_attempts_lookup_idx ON login_attempts (actor_type, identifier, created_at);
CREATE INDEX login_attempts_ip_idx ON login_attempts (ip_address, created_at);

INSERT INTO companies (code, name, description, status)
VALUES (1000, '老香港油鸡', 'Migrated shop', 'ACTIVE');

INSERT INTO company_groups (company_id, code, name)
SELECT c.id, g.code, g.name
FROM companies c
CROSS JOIN (
  VALUES
    ('SUPER_ADMIN', 'Super Admin'),
    ('ADMIN', 'Admin'),
    ('MANAGER', 'Manager'),
    ('STAFF', 'Staff')
) AS g(code, name)
WHERE c.code = 1000;

INSERT INTO group_permissions (group_id, permission)
SELECT g.id, p.permission
FROM company_groups g
JOIN companies c ON c.id = g.company_id
JOIN (
  VALUES
    ('SUPER_ADMIN', 'MANAGE_PROFILE'),
    ('SUPER_ADMIN', 'MANAGE_REPORT'),
    ('SUPER_ADMIN', 'MANAGE_GENERAL_SETTING'),
    ('SUPER_ADMIN', 'MANAGE_EMPLOYEES'),
    ('SUPER_ADMIN', 'MANAGE_MENU'),
    ('SUPER_ADMIN', 'MANAGE_LISTING'),
    ('SUPER_ADMIN', 'MANAGE_ORDER_FORM'),
    ('ADMIN', 'MANAGE_PROFILE'),
    ('ADMIN', 'MANAGE_REPORT'),
    ('ADMIN', 'MANAGE_GENERAL_SETTING'),
    ('ADMIN', 'MANAGE_MENU'),
    ('ADMIN', 'MANAGE_LISTING'),
    ('ADMIN', 'MANAGE_ORDER_FORM'),
    ('MANAGER', 'MANAGE_LISTING'),
    ('MANAGER', 'MANAGE_ORDER_FORM'),
    ('MANAGER', 'MANAGE_PROFILE'),
    ('MANAGER', 'MANAGE_GENERAL_SETTING'),
    ('MANAGER', 'MANAGE_REPORT'),
    ('STAFF', 'MANAGE_LISTING'),
    ('STAFF', 'MANAGE_ORDER_FORM'),
    ('STAFF', 'MANAGE_PROFILE')
) AS p(group_code, permission)
  ON p.group_code = g.code
WHERE c.code = 1000;

ALTER TABLE menu_categories ADD COLUMN company_id BIGINT REFERENCES companies (id);
UPDATE menu_categories SET company_id = (SELECT id FROM companies WHERE code = 1000);
ALTER TABLE menu_categories ALTER COLUMN company_id SET NOT NULL;
CREATE INDEX menu_categories_company_idx ON menu_categories (company_id);

ALTER TABLE menu_items ADD COLUMN company_id BIGINT REFERENCES companies (id);
UPDATE menu_items SET company_id = (SELECT id FROM companies WHERE code = 1000);
ALTER TABLE menu_items ALTER COLUMN company_id SET NOT NULL;
CREATE INDEX menu_items_company_idx ON menu_items (company_id);

ALTER TABLE menu_options ADD COLUMN company_id BIGINT REFERENCES companies (id);
UPDATE menu_options SET company_id = (SELECT id FROM companies WHERE code = 1000);
ALTER TABLE menu_options ALTER COLUMN company_id SET NOT NULL;
CREATE INDEX menu_options_company_idx ON menu_options (company_id);

ALTER TABLE menu_item_weights ADD COLUMN company_id BIGINT REFERENCES companies (id);
UPDATE menu_item_weights w
SET company_id = i.company_id
FROM menu_items i
WHERE w.menu_item_id = i.id;
UPDATE menu_item_weights
SET company_id = (SELECT id FROM companies WHERE code = 1000)
WHERE company_id IS NULL;
ALTER TABLE menu_item_weights ALTER COLUMN company_id SET NOT NULL;

ALTER TABLE pre_orders ADD COLUMN company_id BIGINT REFERENCES companies (id);
UPDATE pre_orders SET company_id = (SELECT id FROM companies WHERE code = 1000);
ALTER TABLE pre_orders ALTER COLUMN company_id SET NOT NULL;
ALTER TABLE pre_orders DROP CONSTRAINT IF EXISTS pre_orders_receipt_id_key;
ALTER TABLE pre_orders ADD CONSTRAINT pre_orders_company_receipt_id_key UNIQUE (company_id, receipt_id);
CREATE INDEX pre_orders_company_idx ON pre_orders (company_id);

ALTER TABLE pre_order_items ADD COLUMN company_id BIGINT REFERENCES companies (id);
UPDATE pre_order_items i
SET company_id = o.company_id
FROM pre_orders o
WHERE i.pre_order_id = o.id;
UPDATE pre_order_items
SET company_id = (SELECT id FROM companies WHERE code = 1000)
WHERE company_id IS NULL;
ALTER TABLE pre_order_items ALTER COLUMN company_id SET NOT NULL;
CREATE INDEX pre_order_items_company_idx ON pre_order_items (company_id);

ALTER TABLE receipt_sequences ADD COLUMN company_id BIGINT REFERENCES companies (id);
UPDATE receipt_sequences SET company_id = (SELECT id FROM companies WHERE code = 1000);
ALTER TABLE receipt_sequences ALTER COLUMN company_id SET NOT NULL;
ALTER TABLE receipt_sequences DROP CONSTRAINT receipt_sequences_pkey;
ALTER TABLE receipt_sequences ADD PRIMARY KEY (company_id, name);

ALTER TABLE app_settings DROP CONSTRAINT IF EXISTS app_settings_id_check;
ALTER TABLE app_settings ADD COLUMN company_id BIGINT REFERENCES companies (id);
UPDATE app_settings SET company_id = (SELECT id FROM companies WHERE code = 1000);
ALTER TABLE app_settings ALTER COLUMN company_id SET NOT NULL;
ALTER TABLE app_settings ADD CONSTRAINT app_settings_company_id_key UNIQUE (company_id);

ALTER TABLE audit_logs ADD COLUMN company_id BIGINT REFERENCES companies (id);
ALTER TABLE audit_logs ADD COLUMN actor_type TEXT NOT NULL DEFAULT 'SYSTEM';
UPDATE audit_logs SET company_id = (SELECT id FROM companies WHERE code = 1000);
CREATE INDEX audit_logs_company_idx ON audit_logs (company_id);
