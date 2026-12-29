INSERT INTO menu_categories (company_id, name, name_en, name_zh, sort_order, is_active)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id, name, name_en, name_zh, sort_order, is_active, created_at, updated_at
