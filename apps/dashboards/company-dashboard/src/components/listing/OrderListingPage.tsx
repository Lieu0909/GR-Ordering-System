"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { countCompanyOrders, deleteOrder, listOrder, updateOrderStatus } from "@/api/order";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { LoadError } from "@/components/common/LoadError";
import { PageTitle } from "@/components/common/PageTitle";
import { PaginationBar } from "@/components/common/PaginationBar";
import { SearchField } from "@/components/common/SearchField";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Tabs } from "@/components/common/Tabs";
import { PageBody } from "@/components/layout/PageBody";
import { CommonConfirmationModal } from "@/components/modals/CommonConfirmationModal";
import { OrderLinesCell } from "@/components/report/OrderLinesCell";
import { DEFAULT_PAGE_SIZE, LISTING_TABS, ROUTES } from "@/constants";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import type { OrderStatus, PreOrder, ReportOrderLine } from "@/types";
import { formatUtcToShopDateTime } from "@/utils/date";
import { DEMO_MENU_CREATE_LIMIT, isDemoCreateLimitReached, isDemoUser } from "@/utils/demoSession";
import { getDisplayName } from "@/utils/menu";
import { formatMoney } from "@/utils/money";

export function OrderListingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, options, locale, translate, setNotice } = useApp();
  const { user } = useAuth();
  const [tab, setTab] = useState<OrderStatus>("PRE_ORDER");
  const [archived, setArchived] = useState(false);
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [page, setPage] = useState(1);
  const pageSize = DEFAULT_PAGE_SIZE;
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [rows, setRows] = useState<PreOrder[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  const load = useCallback(async () => {
    try {
      setError(null);
      const result = await listOrder({
        status: tab,
        include_archived: archived,
        search: query,
        page,
        page_size: pageSize,
      });
      setRows(result.rows);
      setTotal(result.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load orders");
    }
  }, [tab, archived, query, page, pageSize]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [tab, archived, query]);

  function orderLines(order: PreOrder): ReportOrderLine[] {
    return order.items.map((line) => {
      const menuItem = items.find((item) => item.id === line.menu_item_id);
      return {
        name: menuItem
          ? getDisplayName(menuItem, locale)
          : locale === "zh"
            ? line.item_name_zh || line.item_name_en || line.item_name
            : line.item_name_en || line.item_name_zh || line.item_name,
        quantity: line.quantity,
        options: line.selected_options.map((optionName) => {
          const option = options.find((entry) => entry.name === optionName || entry.name_en === optionName || entry.name_zh === optionName);
          return option ? getDisplayName(option, locale) : optionName;
        }),
        remarks: line.remarks,
        weight_kg: line.weight_kg ?? null,
        weight_unit: line.weight_unit ?? null,
      };
    });
  }

  async function changeStatus(id: string, status: OrderStatus) {
    try {
      await updateOrderStatus(id, status);
      await load();
      setNotice({ tone: "success", message: translate("toast.statusUpdated") });
    } catch (err) {
      setNotice({ tone: "error", message: err instanceof Error ? err.message : "Unable to update status" });
    }
  }

  async function openNewOrder() {
    if (isDemoUser(user)) {
      try {
        const orderCount = await countCompanyOrders();
        if (isDemoCreateLimitReached(user, orderCount)) {
          setNotice({
            tone: "error",
            message: translate("listing.demoOrderLimit", { count: DEMO_MENU_CREATE_LIMIT }),
          });
          return;
        }
      } catch (err) {
        setNotice({
          tone: "error",
          message: err instanceof Error ? err.message : translate("listing.demoOrderLimit", { count: DEMO_MENU_CREATE_LIMIT }),
        });
        return;
      }
    }
    router.push(ROUTES.preOrderNew);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await deleteOrder(pendingDelete);
      setPendingDelete(null);
      await load();
      setNotice({ tone: "success", message: translate("toast.deleted") });
    } catch (err) {
      setNotice({ tone: "error", message: err instanceof Error ? err.message : "Unable to delete order" });
    }
  }

  return (
    <PageBody>
      <section className={`panel listing-panel ${!error && rows.length === 0 ? "is-empty" : ""}`}>
        <div className="page-heading">
          <PageTitle>{translate("listing.title")}</PageTitle>
          <ButtonPrimary type="button" onClick={() => void openNewOrder()}>
            {translate("listing.newOrder")}
          </ButtonPrimary>
        </div>
        <Tabs
          tabs={LISTING_TABS.map((status) => ({ id: status, label: translate(`status.${status}`) }))}
          value={tab}
          onChange={setTab}
          extra={
            <label className="toggle">
              <input type="checkbox" checked={archived} onChange={(event) => setArchived(event.target.checked)} />
              {translate("listing.archived")}
            </label>
          }
        />
        <SearchField value={query} onChange={setQuery} placeholder={translate("listing.search")} />
        {error ? <LoadError message={error} onRetry={() => void load()} /> : null}
        <div className="table-wrap desktop-only">
          <table className="listing-table">
            <thead>
              <tr>
                <th>{translate("listing.receiptId")}</th>
                <th>{translate("listing.pickup")}</th>
                <th>{translate("listing.items")}</th>
                <th>{translate("listing.sum")}</th>
                <th>{translate("listing.payment")}</th>
                <th className="status-col">{translate("listing.status")}</th>
                <th>{translate("listing.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((order) => (
                <tr key={order.id}>
                  <td>{order.receipt_id}</td>
                  <td>{formatUtcToShopDateTime(order.pickup_at)}</td>
                  <td>
                    <OrderLinesCell
                      lines={orderLines(order)}
                      expanded={expandedIds.includes(order.id)}
                      onToggle={() =>
                        setExpandedIds((current) =>
                          current.includes(order.id) ? current.filter((id) => id !== order.id) : [...current, order.id],
                        )
                      }
                    />
                  </td>
                  <td>{formatMoney(order.sum_total)}</td>
                  <td>
                    <StatusBadge value={order.payment_status} />
                  </td>
                  <td className="status-col">
                    <select value={order.status} onChange={(event) => changeStatus(order.id, event.target.value as OrderStatus)}>
                      {["PRE_ORDER", "TAKEN", "CANCELLED", "ARCHIVED"].map((status) => (
                        <option key={status} value={status}>
                          {translate(`status.${status}`)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="row-actions">
                    <Link href={`/pre-order/${order.id}/edit`}>{translate("listing.edit")}</Link>
                    <button type="button" onClick={() => setPendingDelete(order.id)}>
                      {translate("listing.delete")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="stack-cards mobile-only">
          {rows.map((order) => (
            <article key={order.id} className="stack-card">
              <strong>{order.receipt_id}</strong>
              <p>{formatUtcToShopDateTime(order.pickup_at)}</p>
              <OrderLinesCell
                lines={orderLines(order)}
                expanded={expandedIds.includes(order.id)}
                onToggle={() =>
                  setExpandedIds((current) =>
                    current.includes(order.id) ? current.filter((id) => id !== order.id) : [...current, order.id],
                  )
                }
              />
              <p>{formatMoney(order.sum_total)}</p>
              <StatusBadge value={order.status} />
              <div className="row-actions">
                <Link href={`/pre-order/${order.id}/edit`}>{translate("listing.edit")}</Link>
                <ButtonSecondary type="button" onClick={() => setPendingDelete(order.id)}>
                  {translate("listing.delete")}
                </ButtonSecondary>
              </div>
            </article>
          ))}
        </div>
        {!error && rows.length === 0 ? <div className="empty-state">{translate("listing.empty")}</div> : null}
        <PaginationBar page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
      </section>
      <CommonConfirmationModal
        open={Boolean(pendingDelete)}
        title={translate("modal.deleteTitle")}
        body={translate("modal.deleteBody")}
        confirmLabel={translate("listing.delete")}
        confirmVariant="danger"
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </PageBody>
  );
}
