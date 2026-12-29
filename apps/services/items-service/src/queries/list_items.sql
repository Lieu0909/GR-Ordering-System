SELECT id, category_id, name, name_en, name_zh, description, description_zh,
       price, image, image_url, weights_enabled, weight_kg, weight_unit, is_active, created_at, updated_at
FROM menu_items
ORDER BY id ASC
