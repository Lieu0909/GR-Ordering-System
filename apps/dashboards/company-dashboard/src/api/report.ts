import { getJson } from "@/api/http";
import type { Paginated, ReportFilters, ReportRow } from "@/types";
import { formatUtcToShopDate, formatUtcToShopTime, resolvePickupAt, type PickupFields } from "@/utils/date";

export type ReportTotals = {
  orders: number;
  sum: number;
  paid: number;
  unpaid: number;
  weight_kg?: number;
  unit_totals?: { kg?: number; 只?: number };
};

export type ReportMetric = {
  id: string;
  name_en: string;
  name_zh: string;
  quantity: number;
  category_id?: string;
  weight_kg?: number;
  weights?: Array<{ weight_kg: number; quantity: number; weight_unit?: "kg" | "只" | string | null }>;
  unit_totals?: { kg?: number; 只?: number };
};

export type ReportResponse = Paginated<ReportRow> & {
  totals: ReportTotals;
  metrics: {
    items: ReportMetric[];
    categories: ReportMetric[];
  };
};

function reportParams(filters: ReportFilters, extra?: Record<string, string>) {
  return {
    report_id: "GET_ALL_ORDER_REPORT",
    sort_by: filters.sort_by,
    sort_dir: filters.sort_dir,
    page: String(filters.page),
    page_size: String(filters.page_size),
    ...(filters.category_id ? { category_id: filters.category_id } : {}),
    ...(filters.from_datetime ? { from_datetime: filters.from_datetime } : {}),
    ...(filters.to_datetime ? { to_datetime: filters.to_datetime } : {}),
    ...(filters.from_date ? { from_date: filters.from_date } : {}),
    ...(filters.to_date ? { to_date: filters.to_date } : {}),
    ...(filters.status && filters.status !== "ALL" ? { status: filters.status } : {}),
    ...(filters.search ? { search: filters.search } : {}),
    ...extra,
  };
}

function normalizeRow(row: ReportRow & PickupFields): ReportRow {
  const pickup_at = resolvePickupAt(row);
  return {
    ...row,
    id: String(row.id),
    pickup_at,
    pickup_date: row.pickup_date || formatUtcToShopDate(pickup_at),
    pickup_time: row.pickup_time || formatUtcToShopTime(pickup_at),
    sum_total: Number(row.sum_total),
    items: row.items ?? [],
    order: row.order ?? "",
  };
}

export async function getReport(filters: ReportFilters): Promise<ReportResponse> {
  const live = await getJson<ReportResponse & { rows: Array<ReportRow & PickupFields> }>(
    "/reports",
    reportParams(filters),
  );
  return {
    ...live,
    rows: live.rows.map(normalizeRow),
    totals: live.totals ?? { orders: 0, sum: 0, paid: 0, unpaid: 0, weight_kg: 0 },
    metrics: live.metrics ?? { items: [], categories: [] },
  };
}

export async function exportReport(filters: ReportFilters): Promise<ReportResponse> {
  const live = await getJson<ReportResponse & { rows: Array<ReportRow & PickupFields> }>(
    "/reports/export",
    reportParams(filters),
  );
  return {
    ...live,
    rows: live.rows.map(normalizeRow),
    totals: live.totals ?? { orders: 0, sum: 0, paid: 0, unpaid: 0, weight_kg: 0 },
    metrics: live.metrics ?? { items: [], categories: [] },
  };
}

export function summarize(rows: ReportRow[]): ReportTotals {
  return {
    orders: rows.length,
    sum: rows.reduce((total, row) => total + row.sum_total, 0),
    paid: rows.filter((row) => row.payment_status === "PAID").length,
    unpaid: rows.filter((row) => row.payment_status === "UNPAID").length,
  };
}
