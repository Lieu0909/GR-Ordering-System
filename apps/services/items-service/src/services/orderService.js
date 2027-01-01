import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  RECEIPT_PREFIX,
  RECEIPT_SEQUENCE_NAME,
  RECEIPT_SEQUENCE_START,
} from "../../../utils-services/src/constants.js";
import { applyQueryTokens } from "../../../utils-services/src/db/readQuery.js";
import { withTransaction } from "../../../utils-services/src/db/transaction.js";
import {
  httpError,
  optionalText,
  parseId,
  parseMoney,
  parsePositiveInt,
} from "../../../utils-services/src/http.js";
import { clampPage, clampPageSize, pageOffset } from "../../../utils-services/src/pagination.js";
import { compactShopDate, parsePickupAt, shopDate } from "../../../utils-services/src/timezone.js";
import * as orderModel from "../models/orderModel.js";
import { readQuery } from "../queries.js";
import { serializeOrder } from "../serialize.js";

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function formatReceiptId(sequence, pickupAt) {
  return `${RECEIPT_PREFIX}${sequence}-${compactShopDate(pickupAt)}`;
}

async function loadOrdersWithItems(db, rows, companyId) {
  const items = await orderModel.listOrderItems(
    db,
    rows.map((row) => row.id),
    companyId,
  );
  const grouped = new Map();
  for (const item of items) {
    const key = String(item.pre_order_id);
    const current = grouped.get(key) ?? [];
    current.push(item);
    grouped.set(key, current);
  }
  return rows.map((row) => serializeOrder(row, grouped.get(String(row.id)) ?? []));
}

async function buildLines(db, items, companyId) {
  if (!Array.isArray(items) || items.length === 0) {
    throw httpError(400, "Add at least one dish before saving");
  }
  const lines = [];
  for (const item of items) {
    const menuItemId = parseId(item.menu_item_id, "menu item id");
    const menuItem = await orderModel.getMenuItemForOrder(db, menuItemId, companyId);
    if (!menuItem) {
      throw httpError(400, `Menu item ${menuItemId} was not found`);
    }
    const quantity = parsePositiveInt(item.quantity, "quantity");
    const unitPrice = Number(menuItem.price);
    const weightKg =
      menuItem.weights_enabled && menuItem.weight_kg !== null && menuItem.weight_kg !== undefined
        ? Number(menuItem.weight_kg)
        : null;
    const weightUnit = weightKg == null ? null : menuItem.weight_unit || "kg";
    const selected = Array.isArray(item.selected_options)
      ? item.selected_options.map((option) => String(option))
      : [];
    lines.push({
      menu_item_id: menuItem.id,
      category_id: menuItem.category_id,
      item_name: menuItem.name || menuItem.name_en || menuItem.name_zh,
      item_name_en: menuItem.name_en,
      item_name_zh: menuItem.name_zh,
      quantity,
      unit_price: unitPrice,
      line_total: roundMoney(unitPrice * quantity),
      selected_options: selected,
      remarks: optionalText(item.remarks),
      weight_kg: weightKg,
      weight_unit: weightUnit,
    });
  }
  return lines;
}

export function assertUserPay(userPay, sumTotal, paymentStatus) {
  if (userPay !== null && userPay < sumTotal) {
    throw httpError(400, "User Pay cannot be less than Sum Total");
  }
  if (paymentStatus === "PAID" && (userPay === null || userPay < sumTotal)) {
    throw httpError(400, "User Pay cannot be less than Sum Total");
  }
}

function paymentFields(userPay, sumTotal, paymentStatus) {
  assertUserPay(userPay, sumTotal, paymentStatus);
  return {
    user_pay: userPay,
    change_amount: userPay === null ? null : roundMoney(userPay - sumTotal),
  };
}

function assertStatus(status) {
  if (!ORDER_STATUSES.includes(status)) {
    throw httpError(400, "Invalid order status");
  }
}

function assertPayment(status) {
  if (!PAYMENT_STATUSES.includes(status)) {
    throw httpError(400, "Invalid payment status");
  }
}

export function createOrderService(db, auditLogService) {
  async function audit(meta, action, entityId, beforeData, afterData) {
    await auditLogService.write({
      ...meta,
      action,
      entityType: "pre_order",
      entityId: entityId == null ? null : String(entityId),
      beforeData,
      afterData,
    });
  }

  return {
    async list(companyId, query) {
      const page = clampPage(query.page);
      const pageSize = clampPageSize(query.page_size);
      const filters = ["o.company_id = $1"];
      const values = [companyId];
      const status = optionalText(query.status);
      const includeArchived = query.include_archived === true || query.include_archived === "true" || status === "ARCHIVED";

      if (status && status !== "ALL") {
        assertStatus(status);
        values.push(status);
        const statusSql =
          includeArchived && status !== "ARCHIVED"
            ? await readQuery("filter_orders_status_or_archived.sql")
            : await readQuery("filter_orders_status.sql");
        filters.push(applyQueryTokens(statusSql, { status_param: `$${values.length}` }));
      } else if (!includeArchived) {
        filters.push(await readQuery("filter_orders_exclude_archived.sql"));
      }

      const search = optionalText(query.search);
      if (search) {
        values.push(`%${search.toLowerCase()}%`);
        filters.push(
          applyQueryTokens(await readQuery("filter_orders_search.sql"), {
            search_param: `$${values.length}`,
          }),
        );
      }

      const whereSql = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
      const total = await orderModel.countOrders(db, whereSql, values);
      const rows = await orderModel.listOrders(db, whereSql, values, pageSize, pageOffset(page, pageSize));
      return {
        page,
        page_size: pageSize,
        total,
        rows: await loadOrdersWithItems(db, rows, companyId),
      };
    },

    async get(companyId, id) {
      const orderId = parseId(id, "order id");
      const row = await orderModel.getOrder(db, orderId, companyId);
      if (!row) throw httpError(404, "Order not found");
      const [serialized] = await loadOrdersWithItems(db, [row], companyId);
      return serialized;
    },

    async peekNextReceipt(companyId, pickupDate) {
      const nextValue = (await orderModel.peekReceiptSequence(db, RECEIPT_SEQUENCE_NAME, companyId)) ?? RECEIPT_SEQUENCE_START;
      const date = optionalText(pickupDate) || shopDate();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw httpError(400, "Invalid pickup date");
      }
      return { receipt_id: `${RECEIPT_PREFIX}${nextValue}-${date.replaceAll("-", "")}` };
    },

    async create(companyId, body, meta, isDemo = false) {
      const created = await withTransaction(db, async (client) => {
        if (isDemo) {
          const orderCount = await orderModel.countCompanyOrders(client, companyId);
          if (Number(orderCount) >= 10) {
            throw httpError(403, "Demo accounts can create up to 10 orders.");
          }
        }
        const pickupAt = parsePickupAt(body.pickup_at);
        const mode = await orderModel.getReceiptIdMode(client, companyId);
        let receiptId = optionalText(body.receipt_id);
        if (mode === "AUTO" && !receiptId) {
          const sequence = await orderModel.lockReceiptSequence(client, RECEIPT_SEQUENCE_NAME, companyId);
          const nextValue = Number(sequence?.next_value ?? RECEIPT_SEQUENCE_START);
          receiptId = formatReceiptId(nextValue, pickupAt);
          await orderModel.bumpReceiptSequence(client, RECEIPT_SEQUENCE_NAME, companyId, nextValue + 1);
        } else if (!receiptId) {
          throw httpError(400, "Receipt ID is required");
        } else if (mode === "AUTO") {
          const sequence = await orderModel.lockReceiptSequence(client, RECEIPT_SEQUENCE_NAME, companyId);
          const nextValue = Number(sequence?.next_value ?? RECEIPT_SEQUENCE_START);
          const expected = formatReceiptId(nextValue, pickupAt);
          if (receiptId === expected) {
            await orderModel.bumpReceiptSequence(client, RECEIPT_SEQUENCE_NAME, companyId, nextValue + 1);
          }
        }

        if (await orderModel.findOrderByReceipt(client, receiptId, companyId)) {
          throw httpError(409, "Receipt ID is already used");
        }

        const lines = await buildLines(client, body.items, companyId);
        const sumTotal = roundMoney(lines.reduce((total, line) => total + line.line_total, 0));
        const userPay = parseMoney(body.user_pay, "user_pay", { allowNull: true });
        const status = optionalText(body.status) || "PRE_ORDER";
        const paymentSettings = await orderModel.getOrderPaymentSettings(client, companyId);
        const paymentStatus = paymentSettings.self_payment_confirm
          ? optionalText(body.payment_status) || "UNPAID"
          : paymentSettings.default_payment_status;
        assertStatus(status);
        assertPayment(paymentStatus);
        const payment = paymentFields(userPay, sumTotal, paymentStatus);

        const order = await orderModel.insertOrder(client, companyId, {
          receipt_id: receiptId,
          pickup_at: pickupAt,
          sum_total: sumTotal,
          ...payment,
          payment_status: paymentStatus,
          status,
          remarks: optionalText(body.remarks),
        });
        const items = await orderModel.replaceOrderItems(client, order.id, companyId, lines);
        return serializeOrder(order, items);
      });
      await audit(meta, "CREATE", created.id, null, created);
      return created;
    },

    async update(companyId, id, body, meta) {
      const orderId = parseId(id, "order id");
      const updated = await withTransaction(db, async (client) => {
        const current = await orderModel.getOrder(client, orderId, companyId);
        if (!current) throw httpError(404, "Order not found");
        const currentItems = await orderModel.listOrderItems(client, [orderId], companyId);
        const before = serializeOrder(current, currentItems);

        const pickupAt = body.pickup_at === undefined ? current.pickup_at : parsePickupAt(body.pickup_at);
        const receiptId = body.receipt_id === undefined ? current.receipt_id : optionalText(body.receipt_id);
        if (!receiptId) throw httpError(400, "Receipt ID is required");
        if (await orderModel.findOrderByReceipt(client, receiptId, companyId, orderId)) {
          throw httpError(409, "Receipt ID is already used");
        }

        const lines = body.items === undefined ? null : await buildLines(client, body.items, companyId);
        const existingSerialized = currentItems.map((item) => ({
          line_total: Number(item.line_total),
        }));
        const sumTotal = lines
          ? roundMoney(lines.reduce((total, line) => total + line.line_total, 0))
          : Number(current.sum_total);
        const userPay =
          body.user_pay === undefined ? (current.user_pay === null ? null : Number(current.user_pay)) : parseMoney(body.user_pay, "user_pay", { allowNull: true });
        const status = body.status === undefined ? current.status : optionalText(body.status);
        const paymentStatus = body.payment_status === undefined ? current.payment_status : optionalText(body.payment_status);
        assertStatus(status);
        assertPayment(paymentStatus);
        const payment = paymentFields(userPay, sumTotal, paymentStatus);

        const order = await orderModel.updateOrder(client, orderId, companyId, {
          receipt_id: receiptId,
          pickup_at: pickupAt,
          sum_total: sumTotal,
          ...payment,
          payment_status: paymentStatus,
          status,
          remarks: body.remarks === undefined ? current.remarks : optionalText(body.remarks),
        });
        const items = lines ? await orderModel.replaceOrderItems(client, orderId, companyId, lines) : currentItems;
        return { before, after: serializeOrder(order, items), existingSerialized };
      });
      await audit(meta, "UPDATE", orderId, updated.before, updated.after);
      return updated.after;
    },

    async changeStatus(companyId, id, status, meta) {
      const orderId = parseId(id, "order id");
      assertStatus(status);
      const current = await orderModel.getOrder(db, orderId, companyId);
      if (!current) throw httpError(404, "Order not found");
      const items = await orderModel.listOrderItems(db, [orderId], companyId);
      const before = serializeOrder(current, items);
      const row = await orderModel.updateOrderStatus(db, orderId, companyId, status);
      const after = serializeOrder(row, items);
      await audit(meta, "STATUS_CHANGE", orderId, before, after);
      return after;
    },

    async changePayment(companyId, id, paymentStatus, meta) {
      const orderId = parseId(id, "order id");
      assertPayment(paymentStatus);
      const current = await orderModel.getOrder(db, orderId, companyId);
      if (!current) throw httpError(404, "Order not found");
      const items = await orderModel.listOrderItems(db, [orderId], companyId);
      const before = serializeOrder(current, items);
      assertUserPay(current.user_pay === null ? null : Number(current.user_pay), Number(current.sum_total), paymentStatus);
      const row = await orderModel.updateOrderPayment(db, orderId, companyId, paymentStatus);
      const after = serializeOrder(row, items);
      await audit(meta, "PAYMENT_CHANGE", orderId, before, after);
      return after;
    },

    async remove(companyId, id, meta) {
      const orderId = parseId(id, "order id");
      const current = await orderModel.getOrder(db, orderId, companyId);
      if (!current) throw httpError(404, "Order not found");
      const items = await orderModel.listOrderItems(db, [orderId], companyId);
      const before = serializeOrder(current, items);
      await orderModel.deleteOrder(db, orderId, companyId);
      await audit(meta, "DELETE", orderId, before, null);
      return { ok: true };
    },
  };
}
