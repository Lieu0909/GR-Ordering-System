"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { buildReportRows, summarize } from "@/api/report";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { PaginationBar } from "@/components/common/PaginationBar";
import { StatusBadge } from "@/components/common/StatusBadge";
import { PageBody } from "@/components/layout/PageBody";
import { OrderLinesCell } from "@/components/report/OrderLinesCell";
import { DEFAULT_PAGE_SIZE } from "@/constants";
import { useApp } from "@/context/AppContext";
import type { ReportSortBy, SortDir } from "@/types";
import { downloadExcel, downloadPdf } from "@/utils/exportFiles";
import { localizedName } from "@/utils/i18n";
import { formatMoney } from "@/utils/money";
import { countOrderLines, formatOrderExport } from "@/utils/orderLines";
import { paginate } from "@/utils/pagination";

export function ReportPage() {
  const searchParams = useSearchParams();
  const { categories, items, options, orders, locale, translate } = useApp();
  const [categoryId, setCategoryId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sortBy, setSortBy] = useState<ReportSortBy>("pickup");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const query = searchParams.get("q") ?? "";

  const filters = useMemo(
    () => ({
      category_id: categoryId || undefined,
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
      sort_by: sortBy,
      sort_dir: sortDir,
      page,
      page_size: pageSize,
    }),
    [categoryId, fromDate, toDate, sortBy, sortDir, page, pageSize],
  );

  const rows = useMemo(() => {
    const built = buildReportRows(filters, orders).map((row) => {
      const order = orders.find((entry) => entry.id === row.id);
      const lines = (order?.items ?? []).map((line) => {
        const menuItem = items.find((item) => item.id === line.menu_item_id);
        return {
          name: menuItem ? localizedName(locale, menuItem) : line.item_name,
          quantity: line.quantity,
          options: line.selected_options.map((optionName) => {
            const option = options.find((entry) => entry.name === optionName);
            return option ? localizedName(locale, option) : optionName;
          }),
          remarks: line.remarks,
        };
      });
      return { ...row, items: lines.length ? lines : row.items, order: formatOrderExport(lines.length ? lines : row.items) };
    });
    if (!query) return built;
    return built.filter((row) => `${row.receipt_id} ${row.order}`.toLowerCase().includes(query.toLowerCase()));
  }, [filters, query, orders, items, options, locale]);

  const paged = paginate(rows, page, pageSize);
  const totals = summarize(rows);
  const expandableIds = rows.filter((row) => countOrderLines(row.items) > 4).map((row) => row.id);
  const allExpanded = expandableIds.length > 0 && expandableIds.every((id) => expandedIds.includes(id));

  useEffect(() => {
    setPage(1);
  }, [categoryId, fromDate, toDate, sortBy, sortDir, pageSize, query]);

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
        <div className="filter-row">
          <label>
            {translate("report.category")}
            <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
              <option value="">{translate("report.allCategories")}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {localizedName(locale, category)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {translate("report.fromDate")}
            <input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} />
          </label>
          <label>
            {translate("report.toDate")}
            <input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
          </label>
        </div>
        <div className="summary-bar">
          <span>
            {translate("report.totalOrders")}: {totals.orders}
          </span>
          <span>
            {translate("report.totalSum")}: {formatMoney(totals.sum)}
          </span>
          <span>
            {translate("report.paidCount")}: {totals.paid}
          </span>
          <span>
            {translate("report.unpaidCount")}: {totals.unpaid}
          </span>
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
                <th>{translate("report.order")}</th>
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
