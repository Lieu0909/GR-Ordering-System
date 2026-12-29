(
  LOWER(o.receipt_id) LIKE {{search_param}}
  OR LOWER(COALESCE(o.remarks, '')) LIKE {{search_param}}
  OR EXISTS (
    SELECT 1 FROM pre_order_items i
    WHERE i.pre_order_id = o.id
      AND (
        LOWER(i.item_name) LIKE {{search_param}}
        OR LOWER(COALESCE(i.item_name_en, '')) LIKE {{search_param}}
        OR LOWER(COALESCE(i.item_name_zh, '')) LIKE {{search_param}}
        OR LOWER(COALESCE(i.remarks, '')) LIKE {{search_param}}
        OR LOWER(i.selected_options::text) LIKE {{search_param}}
      )
  )
)
