import { deleteJson, getJson, sendJson, tryLive } from "@/api/http";
import { loadOrders, loadReceiptSeq, saveOrders, saveReceiptSeq } from "@/data/localStore";
import type { OrderStatus, Paginated, PaymentStatus, PreOrder } from "@/types";
import { todayIso } from "@/utils/date";
import { createId } from "@/utils/id";
import { changeDue, sumItems } from "@/utils/money";
import { clampPage, clampPageSize, paginate } from "@/utils/pagination";
import { formatReceiptId, isDuplicateReceipt } from "@/utils/receipt";

export type OrderListQuery = {
  status?: OrderStatus | "ALL";
  include_archived?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
};

function matchesSearch(order: PreOrder, search: string) {
  const haystack = [
    order.receipt_id,
    order.remarks,
    order.pickup_date,
    order.pickup_time,
    ...order.items.flatMap((item) => [item.item_name, item.remarks, ...item.selected_options]),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(search.toLowerCase());
}

export function filterOrders(orders: PreOrder[], query: OrderListQuery): PreOrder[] {
  return orders.filter((order) => {
    const archivedVisible = Boolean(query.include_archived) || query.status === "ARCHIVED";
    if (order.status === "ARCHIVED" && !archivedVisible) return false;
    if (query.status && query.status !== "ALL" && order.status !== query.status) {
      if (!(query.include_archived && order.status === "ARCHIVED")) return false;
    }
    if (query.search && !matchesSearch(order, query.search)) return false;
    return true;
  });
}

function localList(query: OrderListQuery): Paginated<PreOrder> {
  const filtered = filterOrders(loadOrders(), query).sort((a, b) =>
    `${b.pickup_date}T${b.pickup_time}`.localeCompare(`${a.pickup_date}T${a.pickup_time}`),
  );
  return paginate(filtered, clampPage(query.page), clampPageSize(query.page_size));
}

export async function listAllOrders() {
  const live = await tryLive(() => getJson<Paginated<PreOrder>>("/orders", { page: "1", page_size: "50" }));
  if (live?.rows) return live.rows;
  return loadOrders();
}

export async function listOrder(query: OrderListQuery = {}) {
  const live = await tryLive(() =>
    getJson<Paginated<PreOrder>>("/orders", {
      ...(query.status ? { status: query.status } : {}),
      ...(query.search ? { search: query.search } : {}),
      page: String(query.page ?? 1),
      page_size: String(query.page_size ?? 20),
    }),
  );
  return live ?? localList(query);
}

export async function getOrder(id: string) {
  const live = await tryLive(() => getJson<PreOrder>(`/orders/${id}`));
  return live ?? loadOrders().find((order) => order.id === id) ?? null;
}

export async function peekNextReceiptId(pickupDate = todayIso()) {
  const live = await tryLive(() => getJson<{ receipt_id: string }>("/orders/next-receipt"));
  if (live?.receipt_id) return live.receipt_id;
  return formatReceiptId(loadReceiptSeq(), pickupDate);
}

export async function addOrder(
  input: Omit<PreOrder, "id" | "created_at" | "updated_at" | "sum_total" | "change_amount">,
) {
  const live = await tryLive(() => sendJson<PreOrder>("/orders", "post", input));
  if (live) return live;

  const orders = loadOrders();
  if (isDuplicateReceipt(input.receipt_id, orders)) {
    throw new Error("DUPLICATE_RECEIPT");
  }

  const now = new Date().toISOString();
  const sum = sumItems(input.items);
  const order: PreOrder = {
    ...input,
    id: createId("ord"),
    sum_total: sum,
    change_amount: changeDue(input.user_pay, sum),
    created_at: now,
    updated_at: now,
  };
  saveOrders([order, ...orders]);
  saveReceiptSeq(loadReceiptSeq() + 1);
  return order;
}

export async function updateOrder(id: string, input: Partial<PreOrder>) {
  const live = await tryLive(() => sendJson<PreOrder>(`/orders/${id}`, "put", input));
  if (live) return live;

  const orders = loadOrders();
  const current = orders.find((order) => order.id === id);
  if (!current) throw new Error("Order not found");
  if (input.receipt_id && isDuplicateReceipt(input.receipt_id, orders, id)) {
    throw new Error("DUPLICATE_RECEIPT");
  }

  const items = input.items ?? current.items;
  const sum = sumItems(items);
  const userPay = input.user_pay === undefined ? current.user_pay : input.user_pay;
  const next: PreOrder = {
    ...current,
    ...input,
    items,
    sum_total: sum,
    user_pay: userPay,
    change_amount: changeDue(userPay, sum),
    updated_at: new Date().toISOString(),
  };
  saveOrders(orders.map((order) => (order.id === id ? next : order)));
  return next;
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  return updateOrder(id, { status });
}

export async function updateOrderPayment(id: string, payment_status: PaymentStatus) {
  return updateOrder(id, { payment_status });
}

export async function deleteOrder(id: string) {
  const live = await tryLive(() => deleteJson<{ ok: boolean }>(`/orders/${id}`));
  if (live) return live;
  saveOrders(loadOrders().filter((order) => order.id !== id));
  return { ok: true };
}
