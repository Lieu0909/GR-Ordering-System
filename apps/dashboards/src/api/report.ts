import { getJson, tryLive } from "@/api/http";
import { loadCategories, loadItems, loadOrders } from "@/data/localStore";
import type { Paginated, PreOrder, ReportFilters, ReportOrderLine, ReportRow } from "@/types";
import {
  comparePickupAt,
  formatUtcToLocalDate,
  formatUtcToLocalTime,
  migrateStoredOrder,
  resolvePickupAt,
  type PickupFields,
} from "@/utils/date";
import { formatOrderExport } from "@/utils/orderLines";
import { paginate } from "@/utils/pagination";

function orderLines(order: {
  items: { item_name: string; quantity: number; selected_options: string[]; remarks: string }[];
}): ReportOrderLine[] {
  return order.items.map((item) => ({
    name: item.item_name,
    quantity: item.quantity,
    options: item.selected_options,
    remarks: item.remarks,
  }));
}

export function toReportRow(order: PickupFields): Pick<ReportRow, "pickup_at" | "pickup_date" | "pickup_time"> {
  const pickup_at = resolvePickupAt(order);
  return {
    pickup_at,
    pickup_date: formatUtcToLocalDate(pickup_at),
    pickup_time: formatUtcToLocalTime(pickup_at),
  };
}

export function buildReportRows(filters: ReportFilters, orders = loadOrders()): ReportRow[] {
  const items = loadItems();
  const categories = loadCategories();
  const category = categories.find((entry) => entry.id === filters.category_id);

  const rows = orders
    .map((order) => migrateStoredOrder(order) as PreOrder)
    .filter((order) => {
      const localDate = formatUtcToLocalDate(order.pickup_at);
      if (filters.from_date && localDate < filters.from_date) return false;
      if (filters.to_date && localDate > filters.to_date) return false;
      if (filters.category_id) {
        const itemIds = new Set(
          items.filter((item) => item.category_id === filters.category_id).map((item) => item.id),
        );
        const matches = order.items.some(
          (item) => itemIds.has(item.menu_item_id) || (category && item.item_name.includes(category.name)),
        );
        if (!matches) return false;
      }
      return true;
    })
    .map((order) => ({
      id: order.id,
      receipt_id: order.receipt_id,
      ...toReportRow(order),
      items: orderLines(order),
      order: formatOrderExport(orderLines(order)),
      sum_total: order.sum_total,
      payment_status: order.payment_status,
      status: order.status,
    }));

  rows.sort((a, b) => {
    let result = 0;
    if (filters.sort_by === "receipt_id") result = a.receipt_id.localeCompare(b.receipt_id);
    if (filters.sort_by === "pickup") result = comparePickupAt(a.pickup_at, b.pickup_at);
    if (filters.sort_by === "sum") result = a.sum_total - b.sum_total;
    return filters.sort_dir === "desc" ? -result : result;
  });

  return rows;
}

function normalizeLiveReportRow(row: ReportRow & PickupFields): ReportRow {
  return {
    ...row,
    ...toReportRow(row),
  };
}

export async function getReport(filters: ReportFilters): Promise<Paginated<ReportRow> & { totals: ReportTotals }> {
  const live = await tryLive(() =>
    getJson<Paginated<ReportRow & PickupFields> & { totals?: ReportTotals }>("/reports", {
      report_id: "GET_ALL_ORDER_REPORT",
      sort_by: filters.sort_by,
      sort_dir: filters.sort_dir,
      page: String(filters.page),
      page_size: String(filters.page_size),
      ...(filters.category_id ? { category_id: filters.category_id } : {}),
      ...(filters.from_date ? { from_date: filters.from_date } : {}),
      ...(filters.to_date ? { to_date: filters.to_date } : {}),
    }),
  );

  const rows = live?.rows?.map(normalizeLiveReportRow) ?? buildReportRows(filters);
  const page = live ? { ...live, rows } : paginate(rows, filters.page, filters.page_size);
  return {
    ...page,
    totals: live?.totals ?? summarize(rows),
  };
}

export type ReportTotals = {
  orders: number;
  sum: number;
  paid: number;
  unpaid: number;
};

export function summarize(rows: ReportRow[]): ReportTotals {
  return {
    orders: rows.length,
    sum: rows.reduce((total, row) => total + row.sum_total, 0),
    paid: rows.filter((row) => row.payment_status === "PAID").length,
    unpaid: rows.filter((row) => row.payment_status === "UNPAID").length,
  };
}

export async function exportExcel(filters: ReportFilters) {
  return buildReportRows(filters);
}

export async function exportPdf(filters: ReportFilters) {
  return buildReportRows(filters);
}
