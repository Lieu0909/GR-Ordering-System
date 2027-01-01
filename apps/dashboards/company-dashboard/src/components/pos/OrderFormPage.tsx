"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { SearchField } from "@/components/common/SearchField";
import { LoadError } from "@/components/common/LoadError";
import { PageTitle } from "@/components/common/PageTitle";
import { PageBody } from "@/components/layout/PageBody";
import { CommonConfirmationModal } from "@/components/modals/CommonConfirmationModal";
import { CategoryPills } from "@/components/pos/CategoryPills";
import { DishCard } from "@/components/pos/DishCard";
import { OrderPanel } from "@/components/pos/OrderPanel";
import { countCompanyOrders } from "@/api/order";
import { ROUTES } from "@/constants";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { useOrderForm } from "@/hooks/useOrderForm";
import { DEMO_MENU_CREATE_LIMIT, isDemoCreateLimitReached, isDemoUser } from "@/utils/demoSession";
import { groupMenuItemsByCategorySequence } from "@/utils/categorySequence";
import { getDisplayName } from "@/utils/menu";

export function OrderFormPage({ orderId }: { orderId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { categories, items, options, settings, locale, translate, setNotice } = useApp();
  const { user } = useAuth();
  const form = useOrderForm(orderId);
  const [categoryId, setCategoryId] = useState("all");
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [cartOpen, setCartOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [duplicateOpen, setDuplicateOpen] = useState(false);
  const [userPayInvalid, setUserPayInvalid] = useState(false);

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (!item.is_active) return false;
      if (categoryId !== "all" && item.category_id !== categoryId) return false;
      const haystack = `${item.name_en || item.name} ${item.name_zh}`.toLowerCase();
      return haystack.includes(query.toLowerCase());
    });
  }, [items, categoryId, query]);

  const groupedItems = useMemo(
    () => groupMenuItemsByCategorySequence(visibleItems, categories, locale),
    [visibleItems, categories, locale],
  );

  const quantityByItem = useMemo(() => {
    const counts = new Map<string, number>();
    for (const line of form.draft.items) {
      counts.set(line.menu_item_id, (counts.get(line.menu_item_id) ?? 0) + line.quantity);
    }
    return counts;
  }, [form.draft.items]);

  function setDishQuantity(item: (typeof items)[number], quantity: number) {
    form.setDraft((current) => {
      const existing = current.items.find((line) => line.menu_item_id === item.id);
      if (quantity < 1) {
        return { ...current, items: current.items.filter((line) => line.menu_item_id !== item.id) };
      }
      if (!existing) {
        return current;
      }
      return {
        ...current,
        items: current.items.map((line) =>
          line.id === existing.id
            ? { ...line, quantity, line_total: Math.round(line.unit_price * quantity * 100) / 100 }
            : line,
        ),
      };
    });
  }

  function showSaveError(error: string) {
    if (error === translate("toast.needPay")) setUserPayInvalid(true);
    setNotice({ tone: "error", message: error });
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

  function requestSave() {
    const error = form.validate();
    if (error === "DUPLICATE_RECEIPT") {
      setDuplicateOpen(true);
      return;
    }
    if (error) {
      showSaveError(error);
      return;
    }
    setUserPayInvalid(false);
    setConfirmOpen(true);
  }

  async function finishSave(payment: "PAID" | "UNPAID") {
    const error = form.validate(payment);
    if (error) {
      setConfirmOpen(false);
      showSaveError(error);
      return;
    }
    const ok = await form.save(payment);
    setConfirmOpen(false);
    if (ok === "DUPLICATE_RECEIPT") {
      setDuplicateOpen(true);
      return;
    }
    if (ok) router.push(ROUTES.preOrder);
  }

  if (form.loadError) {
    return (
      <PageBody>
        <LoadError message={form.loadError} onRetry={() => window.location.reload()} />
      </PageBody>
    );
  }

  return (
    <PageBody flush>
      <section className="pos-layout">
        <div className="pos-center">
          <div className="page-heading">
            <div>
              <PageTitle>{translate("pos.title")}</PageTitle>
            </div>
            <div className="heading-actions">
              <ButtonPrimary type="button" onClick={() => void openNewOrder()}>
                + {translate("pos.newOrder")}
              </ButtonPrimary>
              <Link href={ROUTES.preOrder}>
                <ButtonSecondary type="button">{translate("pos.listing")}</ButtonSecondary>
              </Link>
            </div>
          </div>
          <SearchField value={query} onChange={setQuery} placeholder={translate("pos.searchDishes")} />
          <CategoryPills categories={categories} activeId={categoryId} onChange={setCategoryId} />
          <div className="dish-category-groups">
            {groupedItems.map((group) => (
              <section key={group.category?.id ?? "uncategorized"} className="dish-category-group">
                {categoryId === "all" ? (
                  <h2 className="dish-category-title">
                    {group.category ? getDisplayName(group.category, locale) : translate("menu.category")}
                  </h2>
                ) : null}
                <div className="dish-grid">
                  {group.items.map((item) => (
                    <DishCard
                      key={item.id}
                      item={item}
                      quantity={quantityByItem.get(item.id) ?? 0}
                      onAdd={(item) => form.addDish(item)}
                      onQty={setDishQuantity}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
          {items.length === 0 ? (
            <div className="empty-state">{translate("pos.emptyMenu")}</div>
          ) : visibleItems.length === 0 ? (
            <div className="empty-state">{translate("pos.noDishes")}</div>
          ) : null}
        </div>
        <div className={`pos-cart ${cartOpen ? "is-open" : ""}`}>
          <OrderPanel
            draft={form.draft}
            options={options}
            sumTotal={form.sumTotal}
            payBack={form.payBack}
            autoReceipt={settings.receipt_id_mode === "AUTO"}
            userPayInvalid={userPayInvalid}
            onDraft={(patch) => {
              if (patch.user_pay !== undefined) setUserPayInvalid(false);
              form.setDraft((current) => ({ ...current, ...patch }));
            }}
            onQty={(id, quantity) => {
              if (quantity < 1) form.setDraft((current) => ({ ...current, items: current.items.filter((item) => item.id !== id) }));
              else form.updateLine(id, { quantity });
            }}
            onRemove={(id) =>
              form.setDraft((current) => ({ ...current, items: current.items.filter((item) => item.id !== id) }))
            }
            onLine={form.updateLine}
            onCancel={() => router.push(ROUTES.preOrder)}
            onSave={requestSave}
            onClose={() => setCartOpen(false)}
          />
        </div>
      </section>
      {cartOpen ? null : (
        <button className="cart-fab" type="button" onClick={() => setCartOpen(true)}>
          {translate("header.openCart")} · {form.draft.items.length}
        </button>
      )}
      <CommonConfirmationModal
        open={duplicateOpen}
        title={translate("modal.duplicateTitle")}
        body={translate("modal.duplicateBody", { receipt: form.draft.receipt_id })}
        onClose={() => setDuplicateOpen(false)}
      />
      <CommonConfirmationModal
        open={confirmOpen}
        title={translate("modal.saveTitle")}
        body={
          settings.self_payment_confirm ? translate("modal.paymentPrompt") : translate("modal.saveBody")
        }
        extraActions={
          settings.self_payment_confirm
            ? [
                { label: translate("modal.unpaid"), variant: "secondary", onClick: () => finishSave("UNPAID") },
                { label: translate("modal.paid"), variant: "primary", onClick: () => finishSave("PAID") },
              ]
            : undefined
        }
        onConfirm={
          settings.self_payment_confirm
            ? undefined
            : () =>
                finishSave(
                  orderId
                    ? form.draft.payment_status
                    : settings.default_payment_status === "PAID"
                      ? "PAID"
                      : "UNPAID",
                )
        }
        onClose={() => setConfirmOpen(false)}
      />
    </PageBody>
  );
}
