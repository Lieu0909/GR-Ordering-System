-- Each weighted item stores a unit of kg or 只. Existing weighted items default
-- to kg. Order lines snapshot the unit with the weight.

ALTER TABLE menu_items
  ADD COLUMN IF NOT EXISTS weight_unit TEXT;

UPDATE menu_items
SET weight_unit = 'kg'
WHERE weights_enabled = TRUE
  AND (weight_unit IS NULL OR BTRIM(weight_unit) = '');

UPDATE menu_items
SET weight_unit = NULL
WHERE weights_enabled = FALSE;

ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS menu_items_weight_unit_check;
ALTER TABLE menu_items
  ADD CONSTRAINT menu_items_weight_unit_check
  CHECK (weight_unit IS NULL OR weight_unit IN ('kg', '只'));

ALTER TABLE pre_order_items
  ADD COLUMN IF NOT EXISTS weight_unit TEXT;

UPDATE pre_order_items
SET weight_unit = 'kg'
WHERE weight_kg IS NOT NULL
  AND (weight_unit IS NULL OR BTRIM(weight_unit) = '');

ALTER TABLE pre_order_items DROP CONSTRAINT IF EXISTS pre_order_items_weight_unit_check;
ALTER TABLE pre_order_items
  ADD CONSTRAINT pre_order_items_weight_unit_check
  CHECK (weight_unit IS NULL OR weight_unit IN ('kg', '只'));
