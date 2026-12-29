import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, REPORT_ID } from "../../../utils-services/src/constants.js";
import { applyQueryTokens, createReadQuery } from "../../../utils-services/src/db/readQuery.js";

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

export async function run(db, params = {}) {
  const page = clampPage(params.page);
  const pageSize = clampPageSize(params.page_size);
  const offset = (page - 1) * pageSize;
  const orderBy = resolveSort(params.sort_by, params.sort_dir);

  const filters = [];
  const values = [];

  if (params.category_id) {
    values.push(params.category_id);
    filters.push(
      applyQueryTokens(await readQuery("filter_all_order_report_category.sql"), {
        category_param: `$${values.length}`,
      }),
    );
  }

  if (params.from_datetime) {
    values.push(params.from_datetime);
    filters.push(
      applyQueryTokens(await readQuery("filter_all_order_report_from_datetime.sql"), {
        from_param: `$${values.length}`,
      }),
    );
  } else if (params.from_date) {
    values.push(params.from_date);
    filters.push(
      applyQueryTokens(await readQuery("filter_all_order_report_from_date.sql"), {
        from_param: `$${values.length}`,
      }),
    );
  }

  if (params.to_datetime) {
    values.push(params.to_datetime);
    filters.push(
      applyQueryTokens(await readQuery("filter_all_order_report_to_datetime.sql"), {
        to_param: `$${values.length}`,
      }),
    );
  } else if (params.to_date) {
    values.push(params.to_date);
    filters.push(
      applyQueryTokens(await readQuery("filter_all_order_report_to_date.sql"), {
        to_param: `$${values.length}`,
      }),
    );
  }

  if (params.status) {
    values.push(params.status);
    filters.push(
      applyQueryTokens(await readQuery("filter_all_order_report_status.sql"), {
        status_param: `$${values.length}`,
      }),
    );
  }

  const where = filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "";

  const countResult = await db.query(
    applyQueryTokens(await readQuery("count_all_order_report.sql"), { where }),
    values,
  );

  values.push(pageSize, offset);
  const rowsResult = await db.query(
    applyQueryTokens(await readQuery("get_all_order_report.sql"), {
      where,
      order_by: orderBy,
      limit: `$${values.length - 1}`,
      offset: `$${values.length}`,
    }),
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
