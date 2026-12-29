SELECT id, category_id, name, name_en, name_zh, price, weights_enabled, weight_kg, weight_unit, is_active
FROM menu_items
WHERE id = $1 AND company_id = $2
