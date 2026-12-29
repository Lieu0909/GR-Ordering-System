import { deleteJson, getJson, sendJson } from "@/api/http";
import type { OrderStatus, Paginated, PaymentStatus, PreOrder } from "@/types";
import { migrateStoredOrder, type PickupFields } from "@/utils/date";

export type OrderListQuery = {
  status?: OrderStatus | "ALL";
  include_archived?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
};

function normalizeOrder(order: PreOrder | (PickupFields & Partial<PreOrder>)): PreOrder {
  const migrated = migrateStoredOrder(order) as PreOrder;
  return {
    ...migrated,
    id: String(migrated.id),
    sum_total: Number(migrated.sum_total),
    user_pay: migrated.user_pay === null || migrated.user_pay === undefined ? null : Number(migrated.user_pay),
    change_amount:
      migrated.change_amount === null || migrated.change_amount === undefined ? null : Number(migrated.change_amount),
    items: (migrated.items ?? []).map((item) => ({
      ...item,
      id: String(item.id),
      menu_item_id: item.menu_item_id ? String(item.menu_item_id) : "",
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      line_total: Number(item.line_total),
      selected_options: item.selected_options ?? [],
      remarks: item.remarks ?? "",
      weight_kg: item.weight_kg === null || item.weight_kg === undefined ? null : Number(item.weight_kg),
      weight_unit: item.weight_kg === null || item.weight_kg === undefined ? null : item.weight_unit === "只" ? "只" : "kg",
    })),
  };
}

export async function countCompanyOrders() {
  const listed = await listOrder({
    status: "ALL",
    include_archived: true,
    page: 1,
    page_size: 1,
  });
  return listed.total;
}

export async function listOrder(query: OrderListQuery = {}) {
  const live = await getJson<Paginated<PreOrder>>("/orders", {
    ...(query.status ? { status: query.status } : {}),
    ...(query.include_archived ? { include_archived: "true" } : {}),
    ...(query.search ? { search: query.search } : {}),
    page: String(query.page ?? 1),
    page_size: String(query.page_size ?? 20),
  });
  return { ...live, rows: live.rows.map((order) => normalizeOrder(order)) };
}

export async function getOrder(id: string) {
  return normalizeOrder(await getJson<PreOrder>(`/orders/${id}`));
}

export async function peekNextReceiptId(pickupDate?: string) {
  const live = await getJson<{ receipt_id: string }>(
    "/orders/next-receipt",
    pickupDate ? { pickup_date: pickupDate } : undefined,
  );
  return live.receipt_id;
}

export async function addOrder(
  input: Omit<PreOrder, "id" | "created_at" | "updated_at" | "sum_total" | "change_amount">,
) {
  return normalizeOrder(await sendJson<PreOrder>("/orders", "post", input));
}

export async function updateOrder(id: string, input: Partial<PreOrder>) {
  return normalizeOrder(await sendJson<PreOrder>(`/orders/${id}`, "put", input));
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  return normalizeOrder(await sendJson<PreOrder>(`/orders/${id}/status`, "patch", { status }));
}

export async function updateOrderPayment(id: string, payment_status: PaymentStatus) {
  return normalizeOrder(await sendJson<PreOrder>(`/orders/${id}/payment`, "patch", { payment_status }));
}

export async function deleteOrder(id: string) {
  return deleteJson<{ ok: boolean }>(`/orders/${id}`);
}
