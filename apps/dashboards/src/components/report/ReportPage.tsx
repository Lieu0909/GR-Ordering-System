"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { buildReportRows, filterOrdersForReport, summarize } from "@/api/report";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { DateTimePicker } from "@/components/common/DateTimePicker";
import { PaginationBar } from "@/components/common/PaginationBar";
import { StatusBadge } from "@/components/common/StatusBadge";
import { PageBody } from "@/components/layout/PageBody";
import { OrderLinesCell } from "@/components/report/OrderLinesCell";
import { DEFAULT_PAGE_SIZE, LISTING_TABS } from "@/constants";
import { useApp } from "@/context/AppContext";
import { sortByAlphabetOrPinyin } from "@/lib/sort";
import type { OrderStatus, ReportSortBy, SortDir } from "@/types";
import { downloadExcel, downloadPdf } from "@/utils/exportFiles";
import { getDisplayName } from "@/utils/menu";
import { formatMoney } from "@/utils/money";
import { countOrderLines, formatOrderExport } from "@/utils/orderLines";
import { paginate } from "@/utils/pagination";
import { aggregateCategoryQuantities, aggregateMenuItemQuantities } from "@/utils/reportMetrics";

export function ReportPage() {
  const searchParams = useSearchParams();
  const { categories, items, options, orders, locale, translate } = useApp();
  const [categoryId, setCategoryId] = useState("");
  const [fromDateTime, setFromDateTime] = useState("");
  const [toDateTime, setToDateTime] = useState("");
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<ReportSortBy>("pickup");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const query = searchParams.get("q") ?? "";

  const sortedCategories = useMemo(
    () => sortByAlphabetOrPinyin(categories, (category) => getDisplayName(category, locale), { locale }),
    [categories, locale],
  );

  const filters = useMemo(
    () => ({
      category_id: categoryId || undefined,
      from_datetime: fromDateTime || undefined,
      to_datetime: toDateTime || undefined,
      status,
      sort_by: sortBy,
      sort_dir: sortDir,
      page,
      page_size: pageSize,
    }),
    [categoryId, fromDateTime, toDateTime, status, sortBy, sortDir, page, pageSize],
  );

  const filteredOrders = useMemo(() => filterOrdersForReport(filters, orders), [filters, orders]);

  const rows = useMemo(() => {
    const built = buildReportRows(filters, orders).map((row) => {
      const order = orders.find((entry) => entry.id === row.id);
      const lines = (order?.items ?? []).map((line) => {
        const menuItem = items.find((item) => item.id === line.menu_item_id);
        return {
          name: menuItem ? getDisplayName(menuItem, locale) : line.item_name,
          quantity: line.quantity,
          options: line.selected_options.map((optionName) => {
            const option = options.find((entry) => entry.name === optionName);
            return option ? getDisplayName(option, locale) : optionName;
          }),
          remarks: line.remarks,
        };
      });
      return { ...row, items: lines.length ? lines : row.items, order: formatOrderExport(lines.length ? lines : row.items) };
    });
    if (!query) return built;
    return built.filter((row) => `${row.receipt_id} ${row.order}`.toLowerCase().includes(query.toLowerCase()));
  }, [filters, query, orders, items, options, locale]);

  const metricOrders = useMemo(() => {
    if (!query) return filteredOrders;
    const visibleIds = new Set(rows.map((row) => row.id));
    return filteredOrders.filter((order) => visibleIds.has(order.id));
  }, [filteredOrders, query, rows]);

  const paged = paginate(rows, page, pageSize);
  const totals = summarize(rows);
  const categoryMetrics = useMemo(
    () => aggregateCategoryQuantities(metricOrders, items, categories, locale),
    [metricOrders, items, categories, locale],
  );
  const itemMetrics = useMemo(
    () => aggregateMenuItemQuantities(metricOrders, items, locale),
    [metricOrders, items, locale],
  );
  const expandableIds = rows.filter((row) => countOrderLines(row.items) > 4).map((row) => row.id);
  const allExpanded = expandableIds.length > 0 && expandableIds.every((id) => expandedIds.includes(id));

  useEffect(() => {
    setPage(1);
  }, [categoryId, fromDateTime, toDateTime, status, sortBy, sortDir, pageSize, query]);

  function toggleSort(next: ReportSortBy) {
    if (sortBy === next) setSortDir((current) => (current === "asc" ? "desc" : "asc"));
    else {
      setSortBy(next);
      setSortDir("asc");
    }
  }

  function toggleRow(id: string) {
    setExpandedIds((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  }

  function toggleAll() {
    setExpandedIds(allExpanded ? [] : expandableIds);
  }

  const categoryFilter = (
    <select
      value={categoryId}
      aria-label={translate("report.category")}
      onChange={(event) => setCategoryId(event.target.value)}
    >
      <option value="">{translate("report.allCategories")}</option>
      {sortedCategories.map((category) => (
        <option key={category.id} value={category.id}>
          {getDisplayName(category, locale)}
        </option>
      ))}
    </select>
  );

  return (
    <PageBody>
      <section className="panel">
        <div className="page-heading">
          <h1>{translate("report.title")}</h1>
          <div className="heading-actions">
            <ButtonSecondary type="button" onClick={() => downloadExcel(rows)}>
              {translate("report.exportExcel")}
            </ButtonSecondary>
            <ButtonPrimary type="button" onClick={() => downloadPdf(rows)}>
              {translate("report.exportPdf")}
            </ButtonPrimary>
          </div>
        </div>
        <div className="tab-row">
          <button className={status === "ALL" ? "is-active" : ""} type="button" onClick={() => setStatus("ALL")}>
            {translate("report.allStatuses")}
          </button>
          {LISTING_TABS.map((entry) => (
            <button key={entry} className={status === entry ? "is-active" : ""} type="button" onClick={() => setStatus(entry)}>
              {translate(`status.${entry}`)}
            </button>
          ))}
        </div>
        <div className="filter-row">
          <DateTimePicker
            label={translate("report.fromDateTime")}
            value={fromDateTime}
            onChange={setFromDateTime}
          />
          <DateTimePicker
            label={translate("report.toDateTime")}
            value={toDateTime}
            onChange={setToDateTime}
          />
        </div>
        <div className="report-metrics">
          <div className="report-metric-cards">
            <article className="report-metric-card">
              <small>{translate("report.totalOrders")}</small>
              <strong>{totals.orders}</strong>
            </article>
            <article className="report-metric-card">
              <small>{translate("report.totalSum")}</small>
              <strong>{formatMoney(totals.sum)}</strong>
            </article>
            <article className="report-metric-card">
              <small>{translate("report.paidCount")}</small>
              <strong>{totals.paid}</strong>
            </article>
            <article className="report-metric-card">
              <small>{translate("report.unpaidCount")}</small>
              <strong>{totals.unpaid}</strong>
            </article>
          </div>
          {categoryMetrics.length > 0 ? (
            <div className="report-metric-chips" aria-label={translate("report.categoryMetrics")}>
              {categoryMetrics.map((metric) => (
                <span key={metric.id} className="report-metric-chip">
                  {metric.name} × {metric.quantity}
                </span>
              ))}
            </div>
          ) : null}
          {itemMetrics.length > 0 ? (
            <div className="report-metric-chips" aria-label={translate("report.itemMetrics")}>
              {itemMetrics.map((metric) => (
                <span key={metric.id} className="report-metric-chip">
                  {metric.name} × {metric.quantity}
                </span>
              ))}
            </div>
          ) : null}
        </div>
        <div className="mobile-only report-mobile-filter">
          <label className="order-col-filter">
            {translate("report.category")}
            {categoryFilter}
          </label>
        </div>
        {expandableIds.length > 0 ? (
          <div className="report-toolbar">
            <ButtonSecondary type="button" onClick={toggleAll}>
              {allExpanded ? translate("report.collapseAll") : translate("report.expandAll")}
            </ButtonSecondary>
          </div>
        ) : null}
        <div className="table-wrap desktop-only">
          <table>
            <thead>
              <tr>
                <th>
                  <button type="button" onClick={() => toggleSort("receipt_id")}>
                    {translate("report.receiptId")}
                  </button>
                </th>
                <th>
                  <button type="button" onClick={() => toggleSort("pickup")}>
                    {translate("report.pickupDate")}
                  </button>
                </th>
                <th>{translate("report.pickupTime")}</th>
                <th>
                  <div className="order-col-filter">
                    <span>{translate("report.order")}</span>
                    {categoryFilter}
                  </div>
                </th>
                <th>
                  <button type="button" onClick={() => toggleSort("sum")}>
                    {translate("report.sum")}
                  </button>
                </th>
                <th>{translate("report.payment")}</th>
                <th>{translate("report.status")}</th>
              </tr>
            </thead>
            <tbody>
              {paged.rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.receipt_id}</td>
                  <td>{row.pickup_date}</td>
                  <td>{row.pickup_time}</td>
                  <td>
                    <OrderLinesCell
                      lines={row.items}
                      expanded={expandedIds.includes(row.id)}
                      onToggle={() => toggleRow(row.id)}
                    />
                  </td>
                  <td>{formatMoney(row.sum_total)}</td>
                  <td>
                    <StatusBadge value={row.payment_status} />
                  </td>
                  <td>
                    <StatusBadge value={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="stack-cards mobile-only">
          {paged.rows.map((row) => (
            <article key={row.id} className="stack-card">
              <strong>{row.receipt_id}</strong>
              <p>
                {row.pickup_date} {row.pickup_time}
              </p>
              <OrderLinesCell
                lines={row.items}
                expanded={expandedIds.includes(row.id)}
                onToggle={() => toggleRow(row.id)}
              />
              <p>{formatMoney(row.sum_total)}</p>
              <StatusBadge value={row.payment_status} />
              <StatusBadge value={row.status} />
            </article>
          ))}
        </div>
        {paged.rows.length === 0 ? <p className="muted">{translate("report.empty")}</p> : null}
        <PaginationBar
          page={paged.page}
          pageSize={paged.page_size}
          total={paged.total}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </section>
    </PageBody>
  );
}
