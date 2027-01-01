SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_sort_order
FROM menu_items
WHERE company_id = $1 AND category_id = $2
