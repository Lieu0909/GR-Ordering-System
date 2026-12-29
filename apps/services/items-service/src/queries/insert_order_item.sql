INSERT INTO pre_order_items (
  pre_order_id, menu_item_id, category_id, item_name, item_name_en, item_name_zh,
  quantity, unit_price, line_total, selected_options, remarks, weight_kg, weight_unit
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12, $13)
RETURNING id, pre_order_id, menu_item_id, category_id, item_name, item_name_en, item_name_zh,
          quantity, unit_price, line_total, selected_options, remarks, weight_kg, weight_unit, created_at
