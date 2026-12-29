SELECT id, category_id, name, name_en, name_zh, price, weights_enabled, is_active
FROM menu_items
WHERE id = $1
