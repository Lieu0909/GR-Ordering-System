SELECT id, menu_item_id, weight_kg, price, sort_order
FROM menu_item_weights
WHERE menu_item_id = $1
ORDER BY sort_order, weight_kg
