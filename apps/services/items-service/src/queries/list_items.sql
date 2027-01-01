SELECT i.id, i.category_id, i.name, i.name_en, i.name_zh, i.description, i.description_zh,
       i.price, i.image, i.image_url, i.weights_enabled, i.weight_kg, i.weight_unit,
       i.sort_order, i.is_active, i.created_at, i.updated_at
FROM menu_items i
JOIN menu_categories c ON c.id = i.category_id
WHERE i.company_id = $1
ORDER BY
  c.sort_order ASC,
  i.sort_order ASC,
  LOWER(
    COALESCE(
      NULLIF(BTRIM(i.name_en), ''),
      NULLIF(BTRIM(i.name), ''),
      NULLIF(BTRIM(i.name_zh), ''),
      ''
    )
  ) ASC,
  i.id ASC
