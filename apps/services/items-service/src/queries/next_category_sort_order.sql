SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_sort_order
FROM menu_categories
WHERE company_id = $1
