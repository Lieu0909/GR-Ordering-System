UPDATE menu_items
SET category_id = $2, name = $3, name_en = $4, name_zh = $5,
    description = $6, description_zh = $7, price = $8, image = $9,
    image_url = $10, weights_enabled = $11, weight_kg = $12, weight_unit = $13, is_active = $14, updated_at = NOW()
WHERE id = $1
RETURNING id, category_id, name, name_en, name_zh, description, description_zh,
          price, image, image_url, weights_enabled, weight_kg, weight_unit, is_active, created_at, updated_at
