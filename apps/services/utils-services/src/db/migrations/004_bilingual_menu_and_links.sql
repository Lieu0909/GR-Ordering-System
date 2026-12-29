-- Bilingual names, item media/description, optional-request links, and
-- order-line snapshots so past orders stay readable after menu deletes.

ALTER TABLE menu_categories
  ADD COLUMN IF NOT EXISTS name_en TEXT,
  ADD COLUMN IF NOT EXISTS name_zh TEXT;

UPDATE menu_categories
SET
  name_en = COALESCE(NULLIF(BTRIM(name_en), ''), NULLIF(BTRIM(name), '')),
  name_zh = COALESCE(name_zh, '')
WHERE name_en IS NULL OR name_zh IS NULL;

ALTER TABLE menu_categories
  ALTER COLUMN name_en DROP NOT NULL,
  ALTER COLUMN name_zh DROP NOT NULL;

ALTER TABLE menu_categories DROP CONSTRAINT IF EXISTS menu_categories_name_key;
ALTER TABLE menu_categories ALTER COLUMN name DROP NOT NULL;

ALTER TABLE menu_categories DROP CONSTRAINT IF EXISTS menu_categories_name_present;
ALTER TABLE menu_categories
  ADD CONSTRAINT menu_categories_name_present CHECK (
    length(BTRIM(COALESCE(name_en, ''))) > 0
    OR length(BTRIM(COALESCE(name_zh, ''))) > 0
  );

ALTER TABLE menu_items
  ADD COLUMN IF NOT EXISTS name_en TEXT,
  ADD COLUMN IF NOT EXISTS name_zh TEXT,
  ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS description_zh TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS image TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS image_url TEXT NOT NULL DEFAULT '';

UPDATE menu_items
SET
  name_en = COALESCE(NULLIF(BTRIM(name_en), ''), NULLIF(BTRIM(name), '')),
  name_zh = COALESCE(name_zh, '')
WHERE name_en IS NULL OR name_zh IS NULL;

ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS menu_items_category_id_name_key;
ALTER TABLE menu_items ALTER COLUMN name DROP NOT NULL;

ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS menu_items_name_present;
ALTER TABLE menu_items
  ADD CONSTRAINT menu_items_name_present CHECK (
    length(BTRIM(COALESCE(name_en, ''))) > 0
    OR length(BTRIM(COALESCE(name_zh, ''))) > 0
  );

ALTER TABLE menu_options
  ADD COLUMN IF NOT EXISTS name_en TEXT,
  ADD COLUMN IF NOT EXISTS name_zh TEXT;

UPDATE menu_options
SET
  name_en = COALESCE(NULLIF(BTRIM(name_en), ''), NULLIF(BTRIM(name), '')),
  name_zh = COALESCE(name_zh, '')
WHERE name_en IS NULL OR name_zh IS NULL;

ALTER TABLE menu_options DROP CONSTRAINT IF EXISTS menu_options_name_key;
ALTER TABLE menu_options ALTER COLUMN name DROP NOT NULL;

ALTER TABLE menu_options DROP CONSTRAINT IF EXISTS menu_options_name_present;
ALTER TABLE menu_options
  ADD CONSTRAINT menu_options_name_present CHECK (
    length(BTRIM(COALESCE(name_en, ''))) > 0
    OR length(BTRIM(COALESCE(name_zh, ''))) > 0
  );

CREATE TABLE IF NOT EXISTS menu_item_options (
  menu_item_id BIGINT NOT NULL REFERENCES menu_items (id) ON DELETE CASCADE,
  menu_option_id BIGINT NOT NULL REFERENCES menu_options (id) ON DELETE CASCADE,
  PRIMARY KEY (menu_item_id, menu_option_id)
);

CREATE INDEX IF NOT EXISTS menu_item_options_option_idx ON menu_item_options (menu_option_id);

ALTER TABLE pre_order_items
  ADD COLUMN IF NOT EXISTS category_id BIGINT,
  ADD COLUMN IF NOT EXISTS item_name_en TEXT,
  ADD COLUMN IF NOT EXISTS item_name_zh TEXT;

UPDATE pre_order_items i
SET
  category_id = COALESCE(i.category_id, m.category_id),
  item_name_en = COALESCE(NULLIF(BTRIM(i.item_name_en), ''), NULLIF(BTRIM(m.name_en), ''), i.item_name),
  item_name_zh = COALESCE(i.item_name_zh, m.name_zh, '')
FROM menu_items m
WHERE i.menu_item_id = m.id;

UPDATE pre_order_items
SET
  item_name_en = COALESCE(NULLIF(BTRIM(item_name_en), ''), item_name),
  item_name_zh = COALESCE(item_name_zh, '')
WHERE item_name_en IS NULL OR item_name_zh IS NULL;

ALTER TABLE pre_order_items DROP CONSTRAINT IF EXISTS pre_order_items_menu_item_id_fkey;
ALTER TABLE pre_order_items
  ADD CONSTRAINT pre_order_items_menu_item_id_fkey
  FOREIGN KEY (menu_item_id) REFERENCES menu_items (id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS pre_order_items_category_idx ON pre_order_items (category_id);
CREATE INDEX IF NOT EXISTS pre_order_items_menu_item_idx ON pre_order_items (menu_item_id);
