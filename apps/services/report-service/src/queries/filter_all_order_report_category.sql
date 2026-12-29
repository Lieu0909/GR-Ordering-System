EXISTS (
  SELECT 1
  FROM pre_order_items i
  LEFT JOIN menu_items m ON m.id = i.menu_item_id
  WHERE i.pre_order_id = o.id
    AND COALESCE(i.category_id, m.category_id) = {{category_param}}
)
