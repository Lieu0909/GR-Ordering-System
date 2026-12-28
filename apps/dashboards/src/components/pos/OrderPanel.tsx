"use client";

import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { CartItem } from "@/components/pos/CartItem";
import { useApp } from "@/context/AppContext";
import type { MenuOption, OrderDraft } from "@/types";
import { localDateFromDateTimeInput } from "@/utils/date";
import { formatMoney } from "@/utils/money";
import { formatReceiptId } from "@/utils/receipt";

type Props = {
  draft: OrderDraft;
  options: MenuOption[];
  sumTotal: number;
  payBack: number | null;
  autoReceipt: boolean;
  onDraft: (patch: Partial<OrderDraft>) => void;
  onQty: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  onLine: (id: string, patch: Partial<OrderDraft["items"][number]>) => void;
  onCancel: () => void;
  onSave: () => void;
  onClose?: () => void;
};

export function OrderPanel({
  draft,
  options,
  sumTotal,
  payBack,
  autoReceipt,
  onDraft,
  onQty,
  onRemove,
  onLine,
  onCancel,
  onSave,
  onClose,
}: Props) {
  const { translate } = useApp();

  return (
    <aside className="order-panel">
      <div className="order-panel-top">
        <div className="order-panel-head">
          <div>
            <p>{translate("pos.order")}</p>
            <strong>{draft.receipt_id || "—"}</strong>
          </div>
          {onClose ? (
            <button
              className="icon-btn mobile-cart-close"
              type="button"
              onClick={onClose}
              aria-label={translate("header.closeCart")}
            >
              ×
            </button>
          ) : null}
        </div>
        <label>
          {translate("pos.receiptId")}
          <input
            value={draft.receipt_id}
            readOnly={autoReceipt && !draft.id}
            placeholder={autoReceipt ? translate("pos.autoReceipt") : translate("pos.manualReceipt")}
            onChange={(event) => onDraft({ receipt_id: event.target.value })}
          />
        </label>
        <div className="split-fields">
          <label>
            {translate("pos.pickupDate")}
            <input type="date" value={draft.pickup_date} onChange={(event) => onDraft({ pickup_date: event.target.value })} />
          </label>
          <label>
            {translate("pos.pickupTime")}
            <input type="time" value={draft.pickup_time} onChange={(event) => onDraft({ pickup_time: event.target.value })} />
          </label>
        </div>
      </div>
      <div className="cart-list">
        {draft.items.length === 0 ? <p className="muted">{translate("pos.emptyCart")}</p> : null}
        {draft.items.map((item) => (
          <CartItem
            key={item.id}
            item={item}
            options={options}
            onQty={(quantity) => onQty(item.id, quantity)}
            onRemove={() => onRemove(item.id)}
            onChange={(patch) => onLine(item.id, patch)}
          />
        ))}
        <label className="order-remarks">
          {translate("pos.remarks")}
          <textarea value={draft.remarks} onChange={(event) => onDraft({ remarks: event.target.value })} />
        </label>
      </div>
      <div className="order-panel-footer">
        <dl className="totals">
          <div>
            <dt>{translate("pos.sumTotal")}</dt>
            <dd>{formatMoney(sumTotal)}</dd>
          </div>
          <div>
            <dt>{translate("pos.userPay")}</dt>
            <dd>
              <input
                inputMode="decimal"
                value={draft.user_pay}
                onChange={(event) => onDraft({ user_pay: event.target.value })}
              />
            </dd>
          </div>
          <div className="total-row">
            <dt>{translate("pos.payBack")}</dt>
            <dd>{payBack === null ? "—" : formatMoney(payBack)}</dd>
          </div>
        </dl>
        <div className="order-actions">
          <ButtonSecondary type="button" onClick={onCancel}>
            {translate("pos.cancel")}
          </ButtonSecondary>
          <ButtonPrimary type="button" onClick={onSave}>
            {translate("pos.save")}
          </ButtonPrimary>
        </div>
      </div>
    </aside>
  );
}
