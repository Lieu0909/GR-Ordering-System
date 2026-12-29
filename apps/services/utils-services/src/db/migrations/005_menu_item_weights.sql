-- Optional per-item weight choices. Order lines snapshot the chosen kg
-- so later menu edits do not rewrite history.

ALTER TABLE menu_items
  ADD COLUMN IF NOT EXISTS weights_enabled BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS menu_item_weights (
  id BIGSERIAL PRIMARY KEY,
  menu_item_id BIGINT NOT NULL REFERENCES menu_items (id) ON DELETE CASCADE,
  weight_kg NUMERIC(10, 3) NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT menu_item_weights_weight_positive CHECK (weight_kg > 0),
  CONSTRAINT menu_item_weights_price_nonnegative CHECK (price >= 0),
  CONSTRAINT menu_item_weights_item_weight_key UNIQUE (menu_item_id, weight_kg)
);

CREATE INDEX IF NOT EXISTS menu_item_weights_item_idx ON menu_item_weights (menu_item_id);

ALTER TABLE pre_order_items
  ADD COLUMN IF NOT EXISTS weight_kg NUMERIC(10, 3);

ALTER TABLE pre_order_items DROP CONSTRAINT IF EXISTS pre_order_items_weight_positive;
ALTER TABLE pre_order_items
  ADD CONSTRAINT pre_order_items_weight_positive CHECK (weight_kg IS NULL OR weight_kg > 0);
