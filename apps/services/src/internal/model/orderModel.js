const ORDER_COLUMNS = `
  id, receipt_id, pickup_at, sum_total, user_pay, change_amount,
  payment_status, status, remarks, created_at, updated_at
`;

const ITEM_COLUMNS = `
  id, pre_order_id, menu_item_id, category_id, item_name, item_name_en, item_name_zh,
  quantity, unit_price, line_total, selected_options, remarks, weight_kg, created_at
`;

export async function findOrderByReceipt(db, receiptId, excludeId = null) {
  const result = excludeId
    ? await db.query(`SELECT id FROM pre_orders WHERE receipt_id = $1 AND id <> $2`, [receiptId, excludeId])
    : await db.query(`SELECT id FROM pre_orders WHERE receipt_id = $1`, [receiptId]);
  return result.rows[0] ?? null;
}

export async function lockReceiptSequence(db, name) {
  const result = await db.query(
    `SELECT name, next_value FROM receipt_sequences WHERE name = $1 FOR UPDATE`,
    [name],
  );
  return result.rows[0] ?? null;
}

export async function bumpReceiptSequence(db, name, nextValue) {
  await db.query(`UPDATE receipt_sequences SET next_value = $2 WHERE name = $1`, [name, nextValue]);
}

export async function peekReceiptSequence(db, name) {
  const result = await db.query(`SELECT next_value FROM receipt_sequences WHERE name = $1`, [name]);
  return result.rows[0]?.next_value ?? null;
}

export async function insertOrder(db, row) {
  const result = await db.query(
    `INSERT INTO pre_orders (
       receipt_id, pickup_at, sum_total, user_pay, change_amount,
       payment_status, status, remarks
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING ${ORDER_COLUMNS}`,
    [
      row.receipt_id,
      row.pickup_at,
      row.sum_total,
      row.user_pay,
      row.change_amount,
      row.payment_status,
      row.status,
      row.remarks,
    ],
  );
  return result.rows[0];
}

export async function updateOrder(db, id, row) {
  const result = await db.query(
    `UPDATE pre_orders
     SET receipt_id = $2, pickup_at = $3, sum_total = $4, user_pay = $5, change_amount = $6,
         payment_status = $7, status = $8, remarks = $9, updated_at = NOW()
     WHERE id = $1
     RETURNING ${ORDER_COLUMNS}`,
    [
      id,
      row.receipt_id,
      row.pickup_at,
      row.sum_total,
      row.user_pay,
      row.change_amount,
      row.payment_status,
      row.status,
      row.remarks,
    ],
  );
  return result.rows[0] ?? null;
}

export async function updateOrderStatus(db, id, status) {
  const result = await db.query(
    `UPDATE pre_orders SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING ${ORDER_COLUMNS}`,
    [id, status],
  );
  return result.rows[0] ?? null;
}

export async function updateOrderPayment(db, id, paymentStatus) {
  const result = await db.query(
    `UPDATE pre_orders SET payment_status = $2, updated_at = NOW() WHERE id = $1 RETURNING ${ORDER_COLUMNS}`,
    [id, paymentStatus],
  );
  return result.rows[0] ?? null;
}

export async function deleteOrder(db, id) {
  const result = await db.query(`DELETE FROM pre_orders WHERE id = $1 RETURNING ${ORDER_COLUMNS}`, [id]);
  return result.rows[0] ?? null;
}

export async function getOrder(db, id) {
  const result = await db.query(`SELECT ${ORDER_COLUMNS} FROM pre_orders WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function listOrderItems(db, orderIds) {
  if (!orderIds.length) return [];
  const result = await db.query(
    `SELECT ${ITEM_COLUMNS} FROM pre_order_items WHERE pre_order_id = ANY($1::bigint[]) ORDER BY id ASC`,
    [orderIds],
  );
  return result.rows;
}

export async function replaceOrderItems(db, orderId, items) {
  await db.query(`DELETE FROM pre_order_items WHERE pre_order_id = $1`, [orderId]);
  const inserted = [];
  for (const item of items) {
    const result = await db.query(
      `INSERT INTO pre_order_items (
         pre_order_id, menu_item_id, category_id, item_name, item_name_en, item_name_zh,
         quantity, unit_price, line_total, selected_options, remarks, weight_kg
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12)
       RETURNING ${ITEM_COLUMNS}`,
      [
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
      ],
    );
    inserted.push(result.rows[0]);
  }
  return inserted;
}

export async function countOrders(db, whereSql, values) {
  const result = await db.query(`SELECT COUNT(*)::INT AS total FROM pre_orders o ${whereSql}`, values);
  return result.rows[0].total;
}

export async function listOrders(db, whereSql, values, limit, offset) {
  const result = await db.query(
    `SELECT ${ORDER_COLUMNS}
     FROM pre_orders o
     ${whereSql}
     ORDER BY o.pickup_at DESC, o.id DESC
     LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, limit, offset],
  );
  return result.rows;
}

export async function getMenuItemForOrder(db, id) {
  const result = await db.query(
    `SELECT id, category_id, name, name_en, name_zh, price, weights_enabled, is_active
     FROM menu_items WHERE id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
}
