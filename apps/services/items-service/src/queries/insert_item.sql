INSERT INTO menu_items (
  company_id, category_id, name, name_en, name_zh, description, description_zh,
  price, image, image_url, weights_enabled, weight_kg, weight_unit, is_active, sort_order
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
RETURNING id, category_id, name, name_en, name_zh, description, description_zh,
          price, image, image_url, weights_enabled, weight_kg, weight_unit, sort_order, is_active, created_at, updated_at
