SELECT l.menu_option_id
FROM menu_item_options l
JOIN menu_items i ON i.id = l.menu_item_id
WHERE l.menu_item_id = $1 AND i.company_id = $2
ORDER BY l.menu_option_id
