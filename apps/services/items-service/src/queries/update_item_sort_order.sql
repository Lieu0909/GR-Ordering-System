UPDATE menu_items
SET sort_order = $3, updated_at = NOW()
WHERE id = $1 AND company_id = $2
RETURNING id, category_id, name, name_en, name_zh, description, description_zh,
          price, image, image_url, weights_enabled, weight_kg, weight_unit, sort_order, is_active, created_at, updated_at
