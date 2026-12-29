import { applyQueryTokens } from "../../../utils-services/src/db/readQuery.js";
import { readQuery } from "../queries.js";

export async function findOrderByReceipt(db, receiptId, excludeId = null) {
  const result = excludeId
    ? await db.query(await readQuery("find_order_by_receipt_excluding.sql"), [receiptId, excludeId])
    : await db.query(await readQuery("find_order_by_receipt.sql"), [receiptId]);
  return result.rows[0] ?? null;
}

export async function lockReceiptSequence(db, name) {
  const result = await db.query(await readQuery("lock_receipt_sequence.sql"), [name]);
  return result.rows[0] ?? null;
}

export async function bumpReceiptSequence(db, name, nextValue) {
  await db.query(await readQuery("bump_receipt_sequence.sql"), [name, nextValue]);
}

export async function peekReceiptSequence(db, name) {
  const result = await db.query(await readQuery("peek_receipt_sequence.sql"), [name]);
  return result.rows[0]?.next_value ?? null;
}

export async function insertOrder(db, row) {
  const result = await db.query(await readQuery("insert_order.sql"), [
    row.receipt_id,
    row.pickup_at,
    row.sum_total,
    row.user_pay,
    row.change_amount,
    row.payment_status,
    row.status,
    row.remarks,
  ]);
  return result.rows[0];
}

export async function updateOrder(db, id, row) {
  const result = await db.query(await readQuery("update_order.sql"), [
    id,
    row.receipt_id,
    row.pickup_at,
    row.sum_total,
    row.user_pay,
    row.change_amount,
    row.payment_status,
    row.status,
    row.remarks,
  ]);
  return result.rows[0] ?? null;
}

export async function updateOrderStatus(db, id, status) {
  const result = await db.query(await readQuery("update_order_status.sql"), [id, status]);
  return result.rows[0] ?? null;
}

export async function updateOrderPayment(db, id, paymentStatus) {
  const result = await db.query(await readQuery("update_order_payment.sql"), [id, paymentStatus]);
  return result.rows[0] ?? null;
}

export async function deleteOrder(db, id) {
  const result = await db.query(await readQuery("delete_order.sql"), [id]);
  return result.rows[0] ?? null;
}

export async function getOrder(db, id) {
  const result = await db.query(await readQuery("get_order.sql"), [id]);
  return result.rows[0] ?? null;
}

export async function listOrderItems(db, orderIds) {
  if (!orderIds.length) return [];
  const result = await db.query(await readQuery("list_order_items.sql"), [orderIds]);
  return result.rows;
}

export async function replaceOrderItems(db, orderId, items) {
  await db.query(await readQuery("delete_order_items.sql"), [orderId]);
  const inserted = [];
  for (const item of items) {
    const result = await db.query(await readQuery("insert_order_item.sql"), [
      orderId,
      item.menu_item_id,
      item.category_id,
      item.item_name,
      item.item_name_en,
      item.item_name_zh,
      item.quantity,
      item.unit_price,
      item.line_total,
      JSON.stringify(item.selected_options ?? []),
      item.remarks,
      item.weight_kg,
      item.weight_unit,
    ]);
    inserted.push(result.rows[0]);
  }
  return inserted;
}

export async function countOrders(db, whereSql, values) {
  const result = await db.query(
    applyQueryTokens(await readQuery("count_orders.sql"), { where: whereSql }),
    values,
  );
  return result.rows[0].total;
}

export async function listOrders(db, whereSql, values, limit, offset) {
  const result = await db.query(
    applyQueryTokens(await readQuery("list_orders.sql"), {
      where: whereSql,
      limit: `$${values.length + 1}`,
      offset: `$${values.length + 2}`,
    }),
    [...values, limit, offset],
  );
  return result.rows;
}

export async function getMenuItemForOrder(db, id) {
  const result = await db.query(await readQuery("get_menu_item_for_order.sql"), [id]);
  return result.rows[0] ?? null;
}

export async function getReceiptIdMode(db) {
  const result = await db.query(await readQuery("select_receipt_id_mode.sql"));
  return result.rows[0]?.receipt_id_mode ?? "AUTO";
}
