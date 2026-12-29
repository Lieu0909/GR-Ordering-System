UPDATE menu_categories
SET name = $3, name_en = $4, name_zh = $5, sort_order = $6, is_active = $7, updated_at = NOW()
WHERE id = $1 AND company_id = $2
RETURNING id, name, name_en, name_zh, sort_order, is_active, created_at, updated_at
