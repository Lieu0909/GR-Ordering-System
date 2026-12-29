SELECT COUNT(*)::INT AS count FROM menu_items WHERE category_id = $1 AND company_id = $2
