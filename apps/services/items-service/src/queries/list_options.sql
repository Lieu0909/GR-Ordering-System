SELECT id, name, name_en, name_zh, is_active, created_at, updated_at
FROM menu_options
WHERE company_id = $1
ORDER BY id ASC
