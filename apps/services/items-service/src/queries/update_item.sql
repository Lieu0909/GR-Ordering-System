UPDATE menu_items
SET category_id = $3, name = $4, name_en = $5, name_zh = $6,
    description = $7, description_zh = $8, price = $9, image = $10,
    image_url = $11, weights_enabled = $12, weight_kg = $13, weight_unit = $14, is_active = $15,
    sort_order = $16, updated_at = NOW()
WHERE id = $1 AND company_id = $2
RETURNING id, category_id, name, name_en, name_zh, description, description_zh,
          price, image, image_url, weights_enabled, weight_kg, weight_unit, sort_order, is_active, created_at, updated_at
