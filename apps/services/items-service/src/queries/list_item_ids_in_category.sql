SELECT id
FROM menu_items
WHERE company_id = $1 AND category_id = $2
ORDER BY sort_order ASC, id ASC
