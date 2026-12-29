DELETE FROM menu_options
WHERE id = $1
RETURNING id, name, name_en, name_zh, is_active, created_at, updated_at
