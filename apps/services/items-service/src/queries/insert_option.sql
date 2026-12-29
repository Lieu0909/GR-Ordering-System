INSERT INTO menu_options (company_id, name, name_en, name_zh, is_active)
VALUES ($1, $2, $3, $4, $5)
RETURNING id, name, name_en, name_zh, is_active, created_at, updated_at
