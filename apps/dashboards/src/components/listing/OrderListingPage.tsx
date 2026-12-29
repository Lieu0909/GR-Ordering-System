"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { deleteOrder, filterOrders, updateOrderStatus } from "@/api/order";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { PaginationBar } from "@/components/common/PaginationBar";
import { SearchField } from "@/components/common/SearchField";
import { StatusBadge } from "@/components/common/StatusBadge";
import { PageBody } from "@/components/layout/PageBody";
import { CommonConfirmationModal } from "@/components/modals/CommonConfirmationModal";
import { DEFAULT_PAGE_SIZE, LISTING_TABS, ROUTES } from "@/constants";
import { useApp } from "@/context/AppContext";
import type { OrderStatus } from "@/types";
import { formatUtcToLocalDateTime } from "@/utils/date";
import { getDisplayName } from "@/utils/menu";
import { formatMoney } from "@/utils/money";
import { paginate } from "@/utils/pagination";

export function OrderListingPage() {
  const searchParams = useSearchParams();
  const { orders, items, locale, refreshOrders, translate, setNotice } = useApp();

  function orderLabel(order: (typeof orders)[number]) {
    return order.items
      .map((line) => {
        const menuItem = items.find((item) => item.id === line.menu_item_id);
        const name = menuItem ? getDisplayName(menuItem, locale) : line.item_name;
        return `${name} x${line.quantity}`;
      })
      .join(", ");
  }
  const [tab, setTab] = useState<OrderStatus>("PRE_ORDER");
  const [archived, setArchived] = useState(false);
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterOrders(orders, { status: tab, include_archived: archived, search: query }),
    [orders, tab, archived, query],
  );
  const paged = paginate(filtered, page, pageSize);

  async function changeStatus(id: string, status: OrderStatus) {
    await updateOrderStatus(id, status);
    await refreshOrders();
    setNotice({ tone: "success", message: translate("toast.statusUpdated") });
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    await deleteOrder(pendingDelete);
    await refreshOrders();
    setPendingDelete(null);
    setNotice({ tone: "success", message: translate("toast.deleted") });
  }

  return (
    <PageBody>
      <section className="panel listing-panel">
        <div className="page-heading">
          <h1>{translate("listing.title")}</h1>
          <Link href={ROUTES.preOrderNew}>
            <ButtonPrimary type="button">{translate("listing.newOrder")}</ButtonPrimary>
          </Link>
        </div>
        <div className="tab-row">
          {LISTING_TABS.map((status) => (
            <button key={status} className={tab === status ? "is-active" : ""} type="button" onClick={() => setTab(status)}>
              {translate(`status.${status}`)}
            </button>
          ))}
          <label className="toggle">
            <input type="checkbox" checked={archived} onChange={(event) => setArchived(event.target.checked)} />
            {translate("listing.archived")}
          </label>
        </div>
        <SearchField value={query} onChange={setQuery} placeholder={translate("listing.search")} />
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
              {paged.rows.map((order) => (
                <tr key={order.id}>
                  <td>{order.receipt_id}</td>
                  <td>
                    {formatUtcToLocalDateTime(order.pickup_at)}
                  </td>
                  <td>{orderLabel(order)}</td>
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
          {paged.rows.map((order) => (
            <article key={order.id} className="stack-card">
              <strong>{order.receipt_id}</strong>
              <p>
                {formatUtcToLocalDateTime(order.pickup_at)}
              </p>
              <p>{orderLabel(order)}</p>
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
        {paged.rows.length === 0 ? <p className="muted">{translate("listing.empty")}</p> : null}
        <PaginationBar
          page={paged.page}
          pageSize={paged.page_size}
          total={paged.total}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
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
