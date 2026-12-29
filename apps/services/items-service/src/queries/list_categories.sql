SELECT id, name, name_en, name_zh, sort_order, is_active, created_at, updated_at
FROM menu_categories
ORDER BY sort_order ASC, id ASC
