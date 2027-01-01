SELECT id, name, name_en, name_zh, sort_order, is_active, created_at, updated_at
FROM menu_categories
WHERE company_id = $1
ORDER BY
  sort_order ASC,
  LOWER(
    COALESCE(
      NULLIF(BTRIM(name_en), ''),
      NULLIF(BTRIM(name), ''),
      NULLIF(BTRIM(name_zh), ''),
      ''
    )
  ) ASC,
  id ASC
