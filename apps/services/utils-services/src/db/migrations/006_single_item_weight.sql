-- Each menu item keeps at most one weight. Existing items inherit the first
-- stored weight option. Order lines keep their recorded weight and price.

ALTER TABLE menu_items
  ADD COLUMN IF NOT EXISTS weight_kg NUMERIC(10, 3);

UPDATE menu_items AS item
SET weight_kg = first_weight.weight_kg
FROM (
  SELECT DISTINCT ON (menu_item_id)
    menu_item_id,
    weight_kg
  FROM menu_item_weights
  ORDER BY menu_item_id, sort_order, weight_kg
) AS first_weight
WHERE item.id = first_weight.menu_item_id
  AND item.weight_kg IS NULL;

UPDATE menu_items
SET weights_enabled = FALSE,
    weight_kg = NULL
WHERE weights_enabled = FALSE;

ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS menu_items_weight_positive;
ALTER TABLE menu_items
  ADD CONSTRAINT menu_items_weight_positive CHECK (weight_kg IS NULL OR weight_kg > 0);
