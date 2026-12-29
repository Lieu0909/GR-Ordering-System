"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { exportReport, getReport, type ReportMetric, type ReportTotals } from "@/api/report";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { DateTimePicker } from "@/components/common/DateTimePicker";
import { LoadError } from "@/components/common/LoadError";
import { PageTitle } from "@/components/common/PageTitle";
import { PaginationBar } from "@/components/common/PaginationBar";
import { SearchField } from "@/components/common/SearchField";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Tabs } from "@/components/common/Tabs";
import { PageBody } from "@/components/layout/PageBody";
import { CategoryFilterSelect } from "@/components/report/CategoryFilterSelect";
import { OrderLinesCell } from "@/components/report/OrderLinesCell";
import { ReportSummaryModal, type SummaryCategory } from "@/components/report/ReportSummaryModal";
import { DEFAULT_PAGE_SIZE, LISTING_TABS } from "@/constants";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { sortByAlphabetOrPinyin } from "@/lib/sort";
import type { OrderStatus, ReportRow, ReportSortBy, SortDir } from "@/types";
import { detectQuickRange, shopRangeForPreset, type QuickRange } from "@/utils/date";
import { downloadExcel, downloadPdf } from "@/utils/exportFiles";
import { getDisplayName } from "@/utils/menu";
import { formatMoney } from "@/utils/money";
import { countOrderLines, formatOrderExport } from "@/utils/orderLines";

const REPORT_TABS: Array<OrderStatus | "ALL"> = ["ALL", ...LISTING_TABS];

export function ReportPage() {
  const searchParams = useSearchParams();
  const { categories, items, options, locale, translate, setNotice } = useApp();
  const { company } = useAuth();
  const defaultRange = shopRangeForPreset("this_month");
  const [categoryId, setCategoryId] = useState("");
  const [fromDateTime, setFromDateTime] = useState(defaultRange.from);
  const [toDateTime, setToDateTime] = useState(defaultRange.to);
  const [quickRange, setQuickRange] = useState<QuickRange>("this_month");
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<ReportSortBy>("pickup");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);
  const pageSize = DEFAULT_PAGE_SIZE;
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [total, setTotal] = useState(0);
  const [totals, setTotals] = useState<ReportTotals>({ orders: 0, sum: 0, paid: 0, unpaid: 0, weight_kg: 0 });
  const [itemMetrics, setItemMetrics] = useState<ReportMetric[]>([]);
  const [categoryMetrics, setCategoryMetrics] = useState<ReportMetric[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [query, setQuery] = useState(searchParams.get("q") ?? "");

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
      search: query || undefined,
      sort_by: sortBy,
      sort_dir: sortDir,
      page,
      page_size: pageSize,
    }),
    [categoryId, fromDateTime, toDateTime, status, query, sortBy, sortDir, page, pageSize],
  );

  const localizeRows = useCallback(
    (source: ReportRow[]) =>
      source.map((row) => {
        const lines = (row.items ?? []).map((line) => {
          const menuItem = items.find((item) => item.id === (line as { menu_item_id?: string }).menu_item_id);
          const named = line as { name?: string; item_name?: string; item_name_en?: string; item_name_zh?: string; quantity: number; options?: string[]; selected_options?: string[]; remarks?: string; weight_kg?: number | null; weight_unit?: "kg" | "只" | null };
          return {
            name: menuItem
              ? getDisplayName(menuItem, locale)
              : locale === "zh"
                ? named.item_name_zh || named.name || named.item_name_en || named.item_name || ""
                : named.item_name_en || named.name || named.item_name_zh || named.item_name || "",
            quantity: named.quantity,
            options: (named.options ?? named.selected_options ?? []).map((optionName) => {
              const option = options.find(
                (entry) => entry.name === optionName || entry.name_en === optionName || entry.name_zh === optionName,
              );
              return option ? getDisplayName(option, locale) : optionName;
            }),
            remarks: named.remarks ?? "",
            weight_kg: named.weight_kg ?? null,
            weight_unit: named.weight_unit ?? null,
          };
        });
        return { ...row, items: lines, order: formatOrderExport(lines, locale) };
      }),
    [items, locale, options],
  );

  const load = useCallback(async () => {
    try {
      setError(null);
      const result = await getReport(filters);
      setRows(localizeRows(result.rows));
      setTotal(result.total);
      setTotals(result.totals);
      setItemMetrics(result.metrics.items);
      setCategoryMetrics(result.metrics.categories);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load report");
    }
  }, [filters, localizeRows]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [categoryId, fromDateTime, toDateTime, status, sortBy, sortDir, query]);

  const summaryGroups: SummaryCategory[] = useMemo(() => {
    const grouped = categoryMetrics.map((category) => ({
      id: category.id,
      name_en: category.name_en,
      name_zh: category.name_zh,
      quantity: category.quantity,
      weight_kg: category.weight_kg ?? 0,
      unit_totals: category.unit_totals ?? { kg: category.weight_kg ?? 0, 只: 0 },
      items: itemMetrics
        .filter((item) => item.category_id === category.id)
        .map((item) => ({
          id: item.id,
          name_en: item.name_en,
          name_zh: item.name_zh,
          quantity: item.quantity,
          weight_kg: item.weight_kg ?? 0,
          unit_totals: item.unit_totals ?? { kg: item.weight_kg ?? 0, 只: 0 },
          weights: item.weights ?? [],
        })),
    }));
    const uncategorized = itemMetrics.filter((item) => !item.category_id);
    if (uncategorized.length) {
      grouped.push({
        id: "uncategorized",
        name_en: "Other",
        name_zh: "其他",
        quantity: uncategorized.reduce((sum, item) => sum + item.quantity, 0),
        weight_kg: uncategorized.reduce((sum, item) => sum + (item.unit_totals?.kg ?? item.weight_kg ?? 0), 0),
        unit_totals: {
          kg: uncategorized.reduce((sum, item) => sum + (item.unit_totals?.kg ?? 0), 0),
          只: uncategorized.reduce((sum, item) => sum + (item.unit_totals?.只 ?? 0), 0),
        },
        items: uncategorized.map((item) => ({
          id: item.id,
          name_en: item.name_en,
          name_zh: item.name_zh,
          quantity: item.quantity,
          weight_kg: item.weight_kg ?? 0,
          unit_totals: item.unit_totals ?? { kg: item.weight_kg ?? 0, 只: 0 },
          weights: item.weights ?? [],
        })),
      });
    }
    return grouped;
  }, [categoryMetrics, itemMetrics]);

  const expandableIds = rows.filter((row) => countOrderLines(row.items) > 4).map((row) => row.id);
  const allExpanded = expandableIds.length > 0 && expandableIds.every((id) => expandedIds.includes(id));

  function applyRange(nextFrom: string, nextTo: string, preset?: QuickRange) {
    setFromDateTime(nextFrom);
    setToDateTime(nextTo);
    setQuickRange(preset ?? detectQuickRange(nextFrom, nextTo));
  }

  function toggleSort(next: ReportSortBy) {
    if (sortBy === next) setSortDir((current) => (current === "asc" ? "desc" : "asc"));
    else {
      setSortBy(next);
      setSortDir("asc");
    }
  }

  async function exportRows(kind: "excel" | "pdf") {
    try {
      const result = await exportReport({ ...filters, page: 1, page_size: DEFAULT_PAGE_SIZE });
      const exported = localizeRows(result.rows);
      const exportOptions = {
        locale,
        fromDateTime,
        toDateTime,
        companyName: company?.name,
      };
      if (kind === "excel") await downloadExcel(exported, exportOptions);
      else await downloadPdf(exported, exportOptions);
    } catch (err) {
      setNotice({ tone: "error", message: err instanceof Error ? err.message : "Export failed" });
    }
  }

  const categoryFilter = (
    <CategoryFilterSelect categories={sortedCategories} value={categoryId} onChange={setCategoryId} />
  );

  return (
    <PageBody>
      <section className={`panel listing-panel ${!error && rows.length === 0 ? "is-empty" : ""}`}>
        <div className="page-heading">
          <PageTitle>{translate("report.title")}</PageTitle>
          <div className="heading-actions">
            <ButtonSecondary type="button" onClick={() => void exportRows("excel")}>
              {translate("report.exportExcel")}
            </ButtonSecondary>
            <ButtonPrimary type="button" onClick={() => void exportRows("pdf")}>
              {translate("report.exportPdf")}
            </ButtonPrimary>
          </div>
        </div>
        <SearchField value={query} onChange={setQuery} placeholder={translate("report.search")} />
        <div className="report-toolbar-row">
          <Tabs
            tabs={REPORT_TABS.map((entry) => ({
              id: entry,
              label: entry === "ALL" ? translate("report.allStatuses") : translate(`status.${entry}`),
            }))}
            value={status}
            onChange={setStatus}
          />
          <div className="filter-row report-filter-row">
            <label>
              {translate("report.quickRange")}
              <select
                value={quickRange}
                onChange={(event) => {
                  const next = event.target.value as QuickRange;
                  if (next === "custom") {
                    setQuickRange("custom");
                    return;
                  }
                  const range = shopRangeForPreset(next);
                  applyRange(range.from, range.to, next);
                }}
              >
                <option value="today">{translate("report.today")}</option>
                <option value="tomorrow">{translate("report.tomorrow")}</option>
                <option value="this_week">{translate("report.thisWeek")}</option>
                <option value="this_month">{translate("report.thisMonth")}</option>
                <option value="custom">{translate("report.custom")}</option>
              </select>
            </label>
            <DateTimePicker
              label={translate("report.fromDateTime")}
              value={fromDateTime}
              onChange={(value) => applyRange(value, toDateTime)}
            />
            <DateTimePicker
              label={translate("report.toDateTime")}
              value={toDateTime}
              onChange={(value) => applyRange(fromDateTime, value)}
            />
          </div>
        </div>
        <div className="report-metrics">
          <div className="report-metric-toolbar">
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
            <ButtonSecondary className="report-summary-btn" type="button" onClick={() => setSummaryOpen(true)}>
              {translate("report.summary")}
            </ButtonSecondary>
          </div>
        </div>
        {error ? <LoadError message={error} onRetry={() => void load()} /> : null}
        <div className="mobile-only report-mobile-filter">
          <label className="order-col-filter">
            {translate("report.category")}
            {categoryFilter}
          </label>
        </div>
        {expandableIds.length > 0 ? (
          <div className="report-toolbar">
            <ButtonSecondary type="button" onClick={() => setExpandedIds(allExpanded ? [] : expandableIds)}>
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
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.receipt_id}</td>
                  <td>{row.pickup_date}</td>
                  <td>{row.pickup_time}</td>
                  <td>
                    <OrderLinesCell
                      lines={row.items}
                      expanded={expandedIds.includes(row.id)}
                      onToggle={() =>
                        setExpandedIds((current) =>
                          current.includes(row.id) ? current.filter((id) => id !== row.id) : [...current, row.id],
                        )
                      }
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
          {rows.map((row) => (
            <article key={row.id} className="stack-card">
              <strong>{row.receipt_id}</strong>
              <p>
                {row.pickup_date} {row.pickup_time}
              </p>
              <OrderLinesCell
                lines={row.items}
                expanded={expandedIds.includes(row.id)}
                onToggle={() =>
                  setExpandedIds((current) =>
                    current.includes(row.id) ? current.filter((id) => id !== row.id) : [...current, row.id],
                  )
                }
              />
              <p>{formatMoney(row.sum_total)}</p>
              <StatusBadge value={row.payment_status} />
              <StatusBadge value={row.status} />
            </article>
          ))}
        </div>
        {!error && rows.length === 0 ? <div className="empty-state">{translate("report.empty")}</div> : null}
        <PaginationBar page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
      </section>
      <ReportSummaryModal
        open={summaryOpen}
        groups={summaryGroups}
        weightTotal={totals.weight_kg ?? 0}
        unitTotals={totals.unit_totals}
        onClose={() => setSummaryOpen(false)}
      />
    </PageBody>
  );
}
