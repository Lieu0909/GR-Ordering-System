import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, REPORT_ID } from "../../constants/index.js";

export const reportId = REPORT_ID.GET_ALL_ORDER_REPORT;

const SORT_COLUMNS = Object.freeze({
  receipt_id: "o.receipt_id",
  pickup: "o.pickup_date, o.pickup_time",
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

export async function run(db, params = {}) {
  const page = clampPage(params.page);
  const pageSize = clampPageSize(params.page_size);
  const offset = (page - 1) * pageSize;
  const orderBy = resolveSort(params.sort_by, params.sort_dir);

  const filters = [];
  const values = [];

  if (params.category_id) {
    values.push(params.category_id);
    filters.push(`EXISTS (
      SELECT 1
      FROM pre_order_items i
      JOIN menu_items m ON m.id = i.menu_item_id
      WHERE i.pre_order_id = o.id AND m.category_id = $${values.length}
    )`);
  }

  if (params.from_date) {
    values.push(params.from_date);
    filters.push(`o.pickup_date >= $${values.length}`);
  }

  if (params.to_date) {
    values.push(params.to_date);
    filters.push(`o.pickup_date <= $${values.length}`);
  }

  const where = filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "";

  const countResult = await db.query(
    `SELECT COUNT(*)::INT AS total FROM pre_orders o ${where}`,
    values,
  );

  values.push(pageSize, offset);
  const rowsResult = await db.query(
    `SELECT
       o.receipt_id,
       o.pickup_date,
       o.pickup_time,
       o.sum_total,
       o.payment_status,
       o.status
     FROM pre_orders o
     ${where}
     ORDER BY ${orderBy}
     LIMIT $${values.length - 1} OFFSET $${values.length}`,
    values,
  );

  return {
    report_id: reportId,
    page,
    page_size: pageSize,
    total: countResult.rows[0].total,
    rows: rowsResult.rows,
  };
}
