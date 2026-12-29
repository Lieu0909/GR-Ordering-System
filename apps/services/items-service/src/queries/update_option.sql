UPDATE menu_options
SET name = $2, name_en = $3, name_zh = $4, is_active = $5, updated_at = NOW()
WHERE id = $1
RETURNING id, name, name_en, name_zh, is_active, created_at, updated_at
