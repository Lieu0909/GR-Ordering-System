SELECT id, menu_item_id, weight_kg, price, sort_order
FROM menu_item_weights
ORDER BY menu_item_id, sort_order, weight_kg
