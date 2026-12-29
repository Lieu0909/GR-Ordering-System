UPDATE menu_categories
SET name = $2, name_en = $3, name_zh = $4, sort_order = $5, is_active = $6, updated_at = NOW()
WHERE id = $1
RETURNING id, name, name_en, name_zh, sort_order, is_active, created_at, updated_at
