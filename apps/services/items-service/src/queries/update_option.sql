UPDATE menu_options
SET name = $3, name_en = $4, name_zh = $5, is_active = $6, updated_at = NOW()
WHERE id = $1 AND company_id = $2
RETURNING id, name, name_en, name_zh, is_active, created_at, updated_at
