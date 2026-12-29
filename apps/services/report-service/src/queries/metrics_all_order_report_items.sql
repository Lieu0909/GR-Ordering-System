SELECT
  COALESCE(i.menu_item_id::text, i.item_name) AS id,
  COALESCE(NULLIF(BTRIM(i.item_name_en), ''), NULLIF(BTRIM(m.name_en), ''), i.item_name) AS name_en,
  COALESCE(NULLIF(BTRIM(i.item_name_zh), ''), NULLIF(BTRIM(m.name_zh), ''), '') AS name_zh,
  COALESCE(i.category_id, m.category_id)::text AS category_id,
  i.weight_kg,
  COALESCE(i.weight_unit, 'kg') AS weight_unit,
  SUM(i.quantity)::INT AS quantity
FROM pre_order_items i
JOIN pre_orders o ON o.id = i.pre_order_id
LEFT JOIN menu_items m ON m.id = i.menu_item_id
{{where}}
GROUP BY 1, 2, 3, 4, 5, 6
