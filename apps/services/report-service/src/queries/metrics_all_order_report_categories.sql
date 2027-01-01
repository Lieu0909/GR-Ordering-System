SELECT
  COALESCE(i.category_id, m.category_id)::text AS id,
  COALESCE(c.name_en, '') AS name_en,
  COALESCE(c.name_zh, '') AS name_zh,
  SUM(i.quantity)::INT AS quantity
FROM pre_order_items i
JOIN pre_orders o ON o.id = i.pre_order_id
LEFT JOIN menu_items m ON m.id = i.menu_item_id
LEFT JOIN menu_categories c ON c.id = COALESCE(i.category_id, m.category_id)
{{where}}
GROUP BY 1, 2, 3
ORDER BY MIN(COALESCE(c.sort_order, 2147483647)) ASC, 1 ASC
