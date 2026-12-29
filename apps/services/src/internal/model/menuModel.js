const CATEGORY_COLUMNS = `
  id, name, name_en, name_zh, sort_order, is_active, created_at, updated_at
`;

const ITEM_COLUMNS = `
  id, category_id, name, name_en, name_zh, description, description_zh,
  price, image, image_url, weights_enabled, is_active, created_at, updated_at
`;

const OPTION_COLUMNS = `
  id, name, name_en, name_zh, is_active, created_at, updated_at
`;

export async function listCategories(db) {
  const result = await db.query(
    `SELECT ${CATEGORY_COLUMNS} FROM menu_categories ORDER BY sort_order ASC, id ASC`,
  );
  return result.rows;
}

export async function getCategory(db, id) {
  const result = await db.query(`SELECT ${CATEGORY_COLUMNS} FROM menu_categories WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function insertCategory(db, row) {
  const result = await db.query(
    `INSERT INTO menu_categories (name, name_en, name_zh, sort_order, is_active)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${CATEGORY_COLUMNS}`,
    [row.name, row.name_en, row.name_zh, row.sort_order, row.is_active],
  );
  return result.rows[0];
}

export async function updateCategory(db, id, row) {
  const result = await db.query(
    `UPDATE menu_categories
     SET name = $2, name_en = $3, name_zh = $4, sort_order = $5, is_active = $6, updated_at = NOW()
     WHERE id = $1
     RETURNING ${CATEGORY_COLUMNS}`,
    [id, row.name, row.name_en, row.name_zh, row.sort_order, row.is_active],
  );
  return result.rows[0] ?? null;
}

export async function countItemsInCategory(db, categoryId) {
  const result = await db.query(`SELECT COUNT(*)::INT AS count FROM menu_items WHERE category_id = $1`, [
    categoryId,
  ]);
  return result.rows[0].count;
}

export async function deleteCategory(db, id) {
  const result = await db.query(`DELETE FROM menu_categories WHERE id = $1 RETURNING ${CATEGORY_COLUMNS}`, [id]);
  return result.rows[0] ?? null;
}

export async function listItems(db) {
  const result = await db.query(`SELECT ${ITEM_COLUMNS} FROM menu_items ORDER BY id ASC`);
  return result.rows;
}

export async function getItem(db, id) {
  const result = await db.query(`SELECT ${ITEM_COLUMNS} FROM menu_items WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function insertItem(db, row) {
  const result = await db.query(
    `INSERT INTO menu_items (
       category_id, name, name_en, name_zh, description, description_zh,
       price, image, image_url, weights_enabled, is_active
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING ${ITEM_COLUMNS}`,
    [
      row.category_id,
      row.name,
      row.name_en,
      row.name_zh,
      row.description,
      row.description_zh,
      row.price,
      row.image,
      row.image_url,
      row.weights_enabled,
      row.is_active,
    ],
  );
  return result.rows[0];
}

export async function updateItem(db, id, row) {
  const result = await db.query(
    `UPDATE menu_items
     SET category_id = $2, name = $3, name_en = $4, name_zh = $5,
         description = $6, description_zh = $7, price = $8, image = $9,
         image_url = $10, weights_enabled = $11, is_active = $12, updated_at = NOW()
     WHERE id = $1
     RETURNING ${ITEM_COLUMNS}`,
    [
      id,
      row.category_id,
      row.name,
      row.name_en,
      row.name_zh,
      row.description,
      row.description_zh,
      row.price,
      row.image,
      row.image_url,
      row.weights_enabled,
      row.is_active,
    ],
  );
  return result.rows[0] ?? null;
}

export async function deleteItem(db, id) {
  const result = await db.query(`DELETE FROM menu_items WHERE id = $1 RETURNING ${ITEM_COLUMNS}`, [id]);
  return result.rows[0] ?? null;
}

export async function listOptions(db) {
  const result = await db.query(`SELECT ${OPTION_COLUMNS} FROM menu_options ORDER BY id ASC`);
  return result.rows;
}

export async function getOption(db, id) {
  const result = await db.query(`SELECT ${OPTION_COLUMNS} FROM menu_options WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function insertOption(db, row) {
  const result = await db.query(
    `INSERT INTO menu_options (name, name_en, name_zh, is_active)
     VALUES ($1, $2, $3, $4)
     RETURNING ${OPTION_COLUMNS}`,
    [row.name, row.name_en, row.name_zh, row.is_active],
  );
  return result.rows[0];
}

export async function updateOption(db, id, row) {
  const result = await db.query(
    `UPDATE menu_options
     SET name = $2, name_en = $3, name_zh = $4, is_active = $5, updated_at = NOW()
     WHERE id = $1
     RETURNING ${OPTION_COLUMNS}`,
    [id, row.name, row.name_en, row.name_zh, row.is_active],
  );
  return result.rows[0] ?? null;
}

export async function deleteOption(db, id) {
  const result = await db.query(`DELETE FROM menu_options WHERE id = $1 RETURNING ${OPTION_COLUMNS}`, [id]);
  return result.rows[0] ?? null;
}

export async function listItemOptionLinks(db) {
  const result = await db.query(
    `SELECT menu_item_id, menu_option_id FROM menu_item_options ORDER BY menu_item_id, menu_option_id`,
  );
  return result.rows;
}

export async function listOptionIdsForItem(db, itemId) {
  const result = await db.query(
    `SELECT menu_option_id FROM menu_item_options WHERE menu_item_id = $1 ORDER BY menu_option_id`,
    [itemId],
  );
  return result.rows.map((row) => String(row.menu_option_id));
}

export async function replaceItemOptions(db, itemId, optionIds) {
  await db.query(`DELETE FROM menu_item_options WHERE menu_item_id = $1`, [itemId]);
  for (const optionId of optionIds) {
    await db.query(
      `INSERT INTO menu_item_options (menu_item_id, menu_option_id) VALUES ($1, $2)`,
      [itemId, optionId],
    );
  }
}

export async function optionExists(db, id) {
  const result = await db.query(`SELECT 1 FROM menu_options WHERE id = $1`, [id]);
  return result.rowCount > 0;
}

export async function listItemWeights(db) {
  const result = await db.query(
    `SELECT id, menu_item_id, weight_kg, price, sort_order
     FROM menu_item_weights
     ORDER BY menu_item_id, sort_order, weight_kg`,
  );
  return result.rows;
}

export async function listWeightsForItem(db, itemId) {
  const result = await db.query(
    `SELECT id, menu_item_id, weight_kg, price, sort_order
     FROM menu_item_weights
     WHERE menu_item_id = $1
     ORDER BY sort_order, weight_kg`,
    [itemId],
  );
  return result.rows;
}

export async function replaceItemWeights(db, itemId, options) {
  await db.query(`DELETE FROM menu_item_weights WHERE menu_item_id = $1`, [itemId]);
  for (const option of options) {
    await db.query(
      `INSERT INTO menu_item_weights (menu_item_id, weight_kg, price, sort_order)
       VALUES ($1, $2, $3, $4)`,
      [itemId, option.weight_kg, option.price, option.sort_order],
    );
  }
}
