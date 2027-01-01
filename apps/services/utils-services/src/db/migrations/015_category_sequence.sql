-- menu_categories already has sort_order from 001_init. Treat it as the
-- per-company display sequence: backfill a stable 1..n order, keep the
-- column NOT NULL, reject negatives, and index company + sequence lookups.

WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY company_id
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
    ) AS next_sort_order
  FROM menu_categories
)
UPDATE menu_categories AS category
SET sort_order = ranked.next_sort_order
FROM ranked
WHERE category.id = ranked.id;

ALTER TABLE menu_categories
  ALTER COLUMN sort_order SET DEFAULT 0,
  ALTER COLUMN sort_order SET NOT NULL;

ALTER TABLE menu_categories
  DROP CONSTRAINT IF EXISTS menu_categories_sort_order_nonnegative;

ALTER TABLE menu_categories
  ADD CONSTRAINT menu_categories_sort_order_nonnegative
  CHECK (sort_order >= 0);

CREATE INDEX IF NOT EXISTS menu_categories_company_sort_idx
  ON menu_categories (company_id, sort_order, id);

-- Menu items get the same per-category display sequence.
ALTER TABLE menu_items
  ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;

WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY company_id, category_id
      ORDER BY
        LOWER(
          COALESCE(
            NULLIF(BTRIM(name_en), ''),
            NULLIF(BTRIM(name), ''),
            NULLIF(BTRIM(name_zh), ''),
            ''
          )
        ) ASC,
        id ASC
    ) AS next_sort_order
  FROM menu_items
)
UPDATE menu_items AS item
SET sort_order = ranked.next_sort_order
FROM ranked
WHERE item.id = ranked.id;

ALTER TABLE menu_items
  ALTER COLUMN sort_order SET DEFAULT 0,
  ALTER COLUMN sort_order SET NOT NULL;

ALTER TABLE menu_items
  DROP CONSTRAINT IF EXISTS menu_items_sort_order_nonnegative;

ALTER TABLE menu_items
  ADD CONSTRAINT menu_items_sort_order_nonnegative
  CHECK (sort_order >= 0);

CREATE INDEX IF NOT EXISTS menu_items_category_sort_idx
  ON menu_items (company_id, category_id, sort_order, id);
