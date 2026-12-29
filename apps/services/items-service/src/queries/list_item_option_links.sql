SELECT l.menu_item_id, l.menu_option_id
FROM menu_item_options l
JOIN menu_items i ON i.id = l.menu_item_id
WHERE i.company_id = $1
ORDER BY l.menu_item_id, l.menu_option_id
