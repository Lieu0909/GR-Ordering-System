import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, ORDER_STATUSES, REPORT_ID } from "../../../utils-services/src/constants.js";
import { applyQueryTokens, createReadQuery } from "../../../utils-services/src/db/readQuery.js";
import { shopLocalToUtcIso, formatUtcInShop } from "../../../utils-services/src/timezone.js";

const readQuery = createReadQuery(path.join(path.dirname(fileURLToPath(import.meta.url)), "../queries"));

export const reportId = REPORT_ID.GET_ALL_ORDER_REPORT;

const SORT_COLUMNS = Object.freeze({
  receipt_id: "o.receipt_id",
  pickup: "o.pickup_at",
  sum: "o.sum_total",
});

const SORT_DIRS = Object.freeze({
  asc: "ASC",
  desc: "DESC",
});

function clampPageSize(pageSize) {
  const parsed = Number.parseInt(pageSize ?? DEFAULT_PAGE_SIZE, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return DEFAULT_PAGE_SIZE;
  }
  return Math.min(parsed, MAX_PAGE_SIZE);
}

function clampPage(page) {
  const parsed = Number.parseInt(page ?? 1, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return 1;
  }
  return parsed;
}

export function resolveSort(sortBy = "pickup", sortDir = "desc") {
  const column = SORT_COLUMNS[sortBy];
  const direction = SORT_DIRS[String(sortDir).toLowerCase()];
  if (!column || !direction) {
    const error = new Error("Invalid sort");
    error.status = 400;
    error.detail = "Invalid sort";
    throw error;
  }
  return `${column} ${direction}`;
}

function asMoney(value) {
  return Number(value ?? 0);
}

function serializeItem(row) {
  const options = Array.isArray(row.selected_options) ? row.selected_options : [];
  return {
    id: String(row.id),
    menu_item_id: row.menu_item_id == null ? "" : String(row.menu_item_id),
    category_id: row.category_id == null ? "" : String(row.category_id),
    item_name: row.item_name,
    item_name_en: row.item_name_en || "",
    item_name_zh: row.item_name_zh || "",
    quantity: Number(row.quantity),
    unit_price: asMoney(row.unit_price),
    line_total: asMoney(row.line_total),
    selected_options: options,
    remarks: row.remarks || "",
    weight_kg: row.weight_kg === null || row.weight_kg === undefined ? null : Number(row.weight_kg),
    weight_unit:
      row.weight_kg === null || row.weight_kg === undefined ? null : row.weight_unit || "kg",
  };
}

function toReportRow(order, items) {
  const pickupAt = order.pickup_at instanceof Date ? order.pickup_at.toISOString() : new Date(order.pickup_at).toISOString();
  const lines = items.map((item) => ({
    name: item.item_name_zh || item.item_name_en || item.item_name,
    quantity: item.quantity,
    options: item.selected_options,
    remarks: item.remarks,
    weight_kg: item.weight_kg,
    weight_unit: item.weight_unit,
  }));
  return {
    id: String(order.id),
    receipt_id: order.receipt_id,
    pickup_at: pickupAt,
    pickup_date: formatUtcInShop(pickupAt, "date"),
    pickup_time: formatUtcInShop(pickupAt, "time"),
    items: lines,
    order_items: items,
    sum_total: asMoney(order.sum_total),
    payment_status: order.payment_status,
    status: order.status,
    remarks: order.remarks || "",
  };
}

async function buildFilters(params) {
  const filters = [];
  const values = [];

  if (!params.company_id) {
    const error = new Error("Company scope is required");
    error.status = 401;
    error.detail = "Authentication required";
    throw error;
  }
  values.push(params.company_id);
  filters.push(`o.company_id = $${values.length}`);

  if (params.category_id) {
    if (!/^\d+$/.test(String(params.category_id))) {
      const error = new Error("Invalid category id");
      error.status = 400;
      error.detail = "Invalid category id";
      throw error;
    }
    values.push(params.category_id);
    filters.push(
      applyQueryTokens(await readQuery("filter_all_order_report_category.sql"), {
        category_param: `$${values.length}`,
      }),
    );
  }

  if (params.from_datetime || params.from_date) {
    values.push(shopLocalToUtcIso(params.from_datetime || params.from_date, "start"));
    filters.push(
      applyQueryTokens(await readQuery("filter_all_order_report_from_datetime.sql"), {
        from_param: `$${values.length}`,
      }),
    );
  }

  if (params.to_datetime || params.to_date) {
    values.push(shopLocalToUtcIso(params.to_datetime || params.to_date, "end"));
    filters.push(
      applyQueryTokens(await readQuery("filter_all_order_report_to_datetime.sql"), {
        to_param: `$${values.length}`,
      }),
    );
  }

  if (params.status && params.status !== "ALL") {
    if (!ORDER_STATUSES.includes(params.status)) {
      const error = new Error("Invalid order status");
      error.status = 400;
      error.detail = "Invalid order status";
      throw error;
    }
    values.push(params.status);
    filters.push(
      applyQueryTokens(await readQuery("filter_all_order_report_status.sql"), {
        status_param: `$${values.length}`,
      }),
    );
  } else if (params.include_archived !== true && params.include_archived !== "true") {
    filters.push(`o.status <> 'ARCHIVED'`);
  }

  if (params.search) {
    values.push(`%${String(params.search).toLowerCase()}%`);
    filters.push(
      applyQueryTokens(await readQuery("filter_all_order_report_search.sql"), {
        search_param: `$${values.length}`,
      }),
    );
  }

  return {
    where: filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "",
    values,
  };
}

async function loadItems(db, orderIds, companyId) {
  if (!orderIds.length) return new Map();
  const result = await db.query(await readQuery("list_report_order_items.sql"), [orderIds, companyId]);
  const grouped = new Map();
  for (const row of result.rows) {
    const key = String(row.pre_order_id);
    const current = grouped.get(key) ?? [];
    current.push(serializeItem(row));
    grouped.set(key, current);
  }
  return grouped;
}

async function loadMetrics(db, where, values) {
  const totalsResult = await db.query(
    applyQueryTokens(await readQuery("metrics_all_order_report.sql"), { where }),
    values,
  );
  const itemResult = await db.query(
    applyQueryTokens(await readQuery("metrics_all_order_report_items.sql"), { where }),
    values,
  );
  const categoryResult = await db.query(
    applyQueryTokens(await readQuery("metrics_all_order_report_categories.sql"), { where }),
    values,
  );
  const totalsRow = totalsResult.rows[0] ?? { orders: 0, sum: 0, paid: 0, unpaid: 0 };
  const items = foldItemMetrics(itemResult.rows);
  const categoryUnits = new Map();
  const unitTotals = { kg: 0, 只: 0 };
  for (const item of items) {
    for (const unit of ["kg", "只"]) {
      const amount = item.unit_totals?.[unit] ?? 0;
      if (!amount) continue;
      unitTotals[unit] = roundMetricWeight(unitTotals[unit] + amount);
      if (item.category_id) {
        const current = categoryUnits.get(item.category_id) ?? { kg: 0, 只: 0 };
        current[unit] = roundMetricWeight(current[unit] + amount);
        categoryUnits.set(item.category_id, current);
      }
    }
  }
  return {
    totals: {
      orders: Number(totalsRow.orders ?? 0),
      sum: asMoney(totalsRow.sum),
      paid: Number(totalsRow.paid ?? 0),
      unpaid: Number(totalsRow.unpaid ?? 0),
      weight_kg: unitTotals.kg,
      unit_totals: unitTotals,
    },
    metrics: {
      items,
      categories: categoryResult.rows
        .filter((row) => row.id)
        .map((row) => ({
          id: row.id,
          name_en: row.name_en || "",
          name_zh: row.name_zh || "",
          quantity: Number(row.quantity ?? 0),
          weight_kg: categoryUnits.get(row.id)?.kg ?? 0,
          unit_totals: categoryUnits.get(row.id) ?? { kg: 0, 只: 0 },
        })),
    },
  };
}

function roundMetricWeight(value) {
  return Math.round((Number(value) + Number.EPSILON) * 1000) / 1000;
}

function foldItemMetrics(rows) {
  const grouped = new Map();
  for (const row of rows) {
    const current = grouped.get(row.id) ?? {
      id: row.id,
      name_en: row.name_en || "",
      name_zh: row.name_zh || "",
      category_id: row.category_id || "",
      quantity: 0,
      weight_kg: 0,
      unit_totals: { kg: 0, 只: 0 },
      weights: [],
    };
    const quantity = Number(row.quantity ?? 0);
    current.quantity += quantity;
    if (row.weight_kg !== null && row.weight_kg !== undefined) {
      const weightKg = roundMetricWeight(row.weight_kg);
      const unit = row.weight_unit === "只" ? "只" : "kg";
      current.weights.push({ weight_kg: weightKg, quantity, weight_unit: unit });
      current.unit_totals[unit] = roundMetricWeight(current.unit_totals[unit] + weightKg * quantity);
      if (unit === "kg") {
        current.weight_kg = current.unit_totals.kg;
      }
    }
    grouped.set(row.id, current);
  }
  return [...grouped.values()];
}

export async function run(db, params = {}) {
  const exportAll = params.export === true || params.export === "true" || params.all === true || params.all === "true";
  const page = clampPage(params.page);
  const pageSize = clampPageSize(params.page_size);
  const offset = (page - 1) * pageSize;
  const orderBy = resolveSort(params.sort_by, params.sort_dir);
  const { where, values } = await buildFilters(params);

  const countResult = await db.query(
    applyQueryTokens(await readQuery("count_all_order_report.sql"), { where }),
    values,
  );
  const { totals, metrics } = await loadMetrics(db, where, values);

  let rowsResult;
  if (exportAll) {
    rowsResult = await db.query(
      applyQueryTokens(await readQuery("get_all_order_report_export.sql"), {
        where,
        order_by: orderBy,
      }),
      values,
    );
  } else {
    const pageValues = [...values, pageSize, offset];
    rowsResult = await db.query(
      applyQueryTokens(await readQuery("get_all_order_report.sql"), {
        where,
        order_by: orderBy,
        limit: `$${pageValues.length - 1}`,
        offset: `$${pageValues.length}`,
      }),
      pageValues,
    );
  }

  const itemsByOrder = await loadItems(
    db,
    rowsResult.rows.map((row) => row.id),
    params.company_id,
  );

  return {
    report_id: reportId,
    page: exportAll ? 1 : page,
    page_size: exportAll ? rowsResult.rows.length : pageSize,
    total: countResult.rows[0].total,
    rows: rowsResult.rows.map((row) => toReportRow(row, itemsByOrder.get(String(row.id)) ?? [])),
    totals,
    metrics,
  };
}
