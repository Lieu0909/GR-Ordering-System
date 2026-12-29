DELETE FROM menu_categories
WHERE id = $1 AND company_id = $2
RETURNING id, name, name_en, name_zh, sort_order, is_active, created_at, updated_at
