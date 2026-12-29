SELECT menu_option_id
FROM menu_item_options
WHERE menu_item_id = $1
ORDER BY menu_option_id
