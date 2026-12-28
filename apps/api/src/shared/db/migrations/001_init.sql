CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE menu_categories (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE menu_items (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT NOT NULL REFERENCES menu_categories (id),
  name TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (category_id, name)
);

CREATE TABLE menu_options (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE receipt_sequences (
  name TEXT PRIMARY KEY,
  next_value BIGINT NOT NULL
);

INSERT INTO receipt_sequences (name, next_value)
VALUES ('pre_order', 100000);

CREATE TABLE pre_orders (
  id BIGSERIAL PRIMARY KEY,
  receipt_id TEXT NOT NULL,
  pickup_date DATE NOT NULL,
  pickup_time TIME NOT NULL,
  sum_total NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (sum_total >= 0),
  user_pay NUMERIC(10, 2) CHECK (user_pay IS NULL OR user_pay >= 0),
  change_amount NUMERIC(10, 2),
  payment_status TEXT NOT NULL DEFAULT 'UNPAID' CHECK (payment_status IN ('PAID', 'UNPAID')),
  status TEXT NOT NULL DEFAULT 'PRE_ORDER' CHECK (status IN ('PRE_ORDER', 'TAKEN', 'CANCELLED', 'ARCHIVED')),
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT pre_orders_receipt_id_key UNIQUE (receipt_id)
);

CREATE TABLE pre_order_items (
  id BIGSERIAL PRIMARY KEY,
  pre_order_id BIGINT NOT NULL REFERENCES pre_orders (id) ON DELETE CASCADE,
  menu_item_id BIGINT REFERENCES menu_items (id),
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  line_total NUMERIC(10, 2) NOT NULL CHECK (line_total >= 0),
  selected_options JSONB NOT NULL DEFAULT '[]'::JSONB,
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE app_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  language TEXT NOT NULL DEFAULT 'zh' CHECK (language IN ('en', 'zh')),
  receipt_id_mode TEXT NOT NULL DEFAULT 'AUTO' CHECK (receipt_id_mode IN ('AUTO', 'MANUAL')),
  self_payment_confirm BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO app_settings (id) VALUES (1);

CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  before_data JSONB,
  after_data JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX pre_orders_status_idx ON pre_orders (status);
CREATE INDEX pre_orders_pickup_idx ON pre_orders (pickup_date, pickup_time);
CREATE INDEX pre_order_items_order_idx ON pre_order_items (pre_order_id);
CREATE INDEX audit_logs_entity_idx ON audit_logs (entity_type, entity_id);
CREATE INDEX audit_logs_created_at_idx ON audit_logs (created_at);
