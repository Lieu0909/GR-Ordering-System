import { readQuery } from "../queries.js";

export async function listCategories(db, companyId) {
  const result = await db.query(await readQuery("list_categories.sql"), [companyId]);
  return result.rows;
}

export async function countCategories(db, companyId) {
  const result = await db.query(await readQuery("count_categories.sql"), [companyId]);
  return result.rows[0].count;
}

export async function nextCategorySortOrder(db, companyId) {
  const result = await db.query(await readQuery("next_category_sort_order.sql"), [companyId]);
  return Number(result.rows[0].next_sort_order);
}

export async function updateCategorySortOrder(db, id, companyId, sortOrder) {
  const result = await db.query(await readQuery("update_category_sort_order.sql"), [id, companyId, sortOrder]);
  return result.rows[0] ?? null;
}

export async function getCategory(db, id, companyId) {
  const result = await db.query(await readQuery("get_category.sql"), [id, companyId]);
  return result.rows[0] ?? null;
}

export async function insertCategory(db, companyId, row) {
  const result = await db.query(await readQuery("insert_category.sql"), [
    companyId,
    row.name,
    row.name_en,
    row.name_zh,
    row.sort_order,
    row.is_active,
  ]);
  return result.rows[0];
}

export async function updateCategory(db, id, companyId, row) {
  const result = await db.query(await readQuery("update_category.sql"), [
    id,
    companyId,
    row.name,
    row.name_en,
    row.name_zh,
    row.sort_order,
    row.is_active,
  ]);
  return result.rows[0] ?? null;
}

export async function countItemsInCategory(db, categoryId, companyId) {
  const result = await db.query(await readQuery("count_items_in_category.sql"), [categoryId, companyId]);
  return result.rows[0].count;
}

export async function deleteCategory(db, id, companyId) {
  const result = await db.query(await readQuery("delete_category.sql"), [id, companyId]);
  return result.rows[0] ?? null;
}

export async function listItems(db, companyId) {
  const result = await db.query(await readQuery("list_items.sql"), [companyId]);
  return result.rows;
}

export async function countItems(db, companyId) {
  const result = await db.query(await readQuery("count_items.sql"), [companyId]);
  return result.rows[0].count;
}

export async function getItem(db, id, companyId) {
  const result = await db.query(await readQuery("get_item.sql"), [id, companyId]);
  return result.rows[0] ?? null;
}

export async function insertItem(db, companyId, row) {
  const result = await db.query(await readQuery("insert_item.sql"), [
    companyId,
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
    row.weight_kg,
    row.weight_unit,
    row.is_active,
    row.sort_order,
  ]);
  return result.rows[0];
}

export async function nextItemSortOrder(db, companyId, categoryId) {
  const result = await db.query(await readQuery("next_item_sort_order.sql"), [companyId, categoryId]);
  return Number(result.rows[0].next_sort_order);
}

export async function listItemIdsInCategory(db, companyId, categoryId) {
  const result = await db.query(await readQuery("list_item_ids_in_category.sql"), [companyId, categoryId]);
  return result.rows.map((row) => String(row.id));
}

export async function updateItemSortOrder(db, id, companyId, sortOrder) {
  const result = await db.query(await readQuery("update_item_sort_order.sql"), [id, companyId, sortOrder]);
  return result.rows[0] ?? null;
}

export async function updateItem(db, id, companyId, row) {
  const result = await db.query(await readQuery("update_item.sql"), [
    id,
    companyId,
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
    row.weight_kg,
    row.weight_unit,
    row.is_active,
    row.sort_order,
  ]);
  return result.rows[0] ?? null;
}

export async function deleteItem(db, id, companyId) {
  const result = await db.query(await readQuery("delete_item.sql"), [id, companyId]);
  return result.rows[0] ?? null;
}

export async function listOptions(db, companyId) {
  const result = await db.query(await readQuery("list_options.sql"), [companyId]);
  return result.rows;
}

export async function countOptions(db, companyId) {
  const result = await db.query(await readQuery("count_options.sql"), [companyId]);
  return result.rows[0].count;
}

export async function getOption(db, id, companyId) {
  const result = await db.query(await readQuery("get_option.sql"), [id, companyId]);
  return result.rows[0] ?? null;
}

export async function insertOption(db, companyId, row) {
  const result = await db.query(await readQuery("insert_option.sql"), [
    companyId,
    row.name,
    row.name_en,
    row.name_zh,
    row.is_active,
  ]);
  return result.rows[0];
}

export async function updateOption(db, id, companyId, row) {
  const result = await db.query(await readQuery("update_option.sql"), [
    id,
    companyId,
    row.name,
    row.name_en,
    row.name_zh,
    row.is_active,
  ]);
  return result.rows[0] ?? null;
}

export async function deleteOption(db, id, companyId) {
  const result = await db.query(await readQuery("delete_option.sql"), [id, companyId]);
  return result.rows[0] ?? null;
}

export async function listItemOptionLinks(db, companyId) {
  const result = await db.query(await readQuery("list_item_option_links.sql"), [companyId]);
  return result.rows;
}

export async function listOptionIdsForItem(db, itemId, companyId) {
  const result = await db.query(await readQuery("list_option_ids_for_item.sql"), [itemId, companyId]);
  return result.rows.map((row) => String(row.menu_option_id));
}

export async function replaceItemOptions(db, itemId, companyId, optionIds) {
  await db.query(await readQuery("delete_item_options.sql"), [itemId, companyId]);
  for (const optionId of optionIds) {
    await db.query(await readQuery("insert_item_option.sql"), [itemId, optionId]);
  }
}

export async function optionExists(db, id, companyId) {
  const result = await db.query(await readQuery("option_exists.sql"), [id, companyId]);
  return result.rowCount > 0;
}
