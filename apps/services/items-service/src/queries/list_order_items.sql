SELECT id, pre_order_id, menu_item_id, category_id, item_name, item_name_en, item_name_zh,
       quantity, unit_price, line_total, selected_options, remarks, weight_kg, weight_unit, created_at
FROM pre_order_items
WHERE pre_order_id = ANY($1::bigint[]) AND company_id = $2
ORDER BY id ASC
