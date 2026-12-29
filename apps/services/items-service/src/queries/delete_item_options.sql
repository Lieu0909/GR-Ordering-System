DELETE FROM menu_item_options
WHERE menu_item_id = $1
  AND EXISTS (
    SELECT 1 FROM menu_items i WHERE i.id = $1 AND i.company_id = $2
  )
