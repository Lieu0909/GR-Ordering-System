"use client";

import {
  AlertTriangle,
  Banknote,
  Calculator,
  ClipboardList,
  Coins,
  Hash,
  MessageSquare,
  Save,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { DateTimePicker } from "@/components/common/DateTimePicker";
import { CartItem } from "@/components/pos/CartItem";
import { useApp } from "@/context/AppContext";
import type { MenuOption, OrderDraft } from "@/types";
import { localDateFromDateTimeInput } from "@/utils/date";
import { formatMoney, parseMoney } from "@/utils/money";
import { formatReceiptId } from "@/utils/receipt";

type Props = {
  draft: OrderDraft;
  options: MenuOption[];
  sumTotal: number;
  payBack: number | null;
  autoReceipt: boolean;
  userPayInvalid?: boolean;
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
  userPayInvalid = false,
  onDraft,
  onQty,
  onRemove,
  onLine,
  onCancel,
  onSave,
  onClose,
}: Props) {
  const { translate } = useApp();
  const parsedPay = parseMoney(draft.user_pay);
  const showPayWarning =
    draft.items.length > 0 && (parsedPay === null || parsedPay < sumTotal);
  const payWarning = parsedPay === null ? translate("pos.userPayEmptyHint") : translate("pos.userPayLowHint");

  return (
    <aside className="order-panel">
      <div className="order-panel-top">
        <div className="order-panel-head">
          <div className="order-panel-title">
            <p className="order-panel-label">
              <ClipboardList className="order-panel-icon" size={16} strokeWidth={1.8} aria-hidden="true" />
              {translate("pos.order")}
            </p>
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
        <div className="order-panel-fields">
          <label>
            <span className="order-panel-label">
              <Hash className="order-panel-icon" size={16} strokeWidth={1.8} aria-hidden="true" />
              {translate("pos.receiptId")}
            </span>
            <input
              value={draft.receipt_id}
              readOnly={autoReceipt && !draft.id}
              placeholder={autoReceipt ? translate("pos.autoReceipt") : translate("pos.manualReceipt")}
              onChange={(event) => onDraft({ receipt_id: event.target.value })}
            />
          </label>
          <DateTimePicker
            label={translate("pos.pickupDateTime")}
            shortcut="newYearEve"
            value={draft.pickup_datetime}
            onChange={(pickup_datetime) => {
              const patch: Partial<OrderDraft> = { pickup_datetime };
              if (autoReceipt && !draft.id && pickup_datetime) {
                const sequence = draft.receipt_id.match(/^O(\d+)-/i)?.[1];
                if (sequence) {
                  patch.receipt_id = formatReceiptId(Number(sequence), localDateFromDateTimeInput(pickup_datetime));
                }
              }
              onDraft(patch);
            }}
          />
        </div>
      </div>
      <div className="cart-list">
        {draft.items.length === 0 ? (
          <p className="muted order-panel-label empty-state">
            <UtensilsCrossed className="order-panel-icon" size={16} strokeWidth={1.8} aria-hidden="true" />
            {translate("pos.emptyCart")}
          </p>
        ) : null}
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
      </div>
      <label className="order-remarks">
        <span className="order-panel-label">
          <MessageSquare className="order-panel-icon" size={16} strokeWidth={1.8} aria-hidden="true" />
          {translate("pos.remarks")}
        </span>
        <textarea value={draft.remarks} onChange={(event) => onDraft({ remarks: event.target.value })} />
      </label>
      <div className="order-panel-footer">
        <dl className="totals">
          <div>
            <dt>
              <Calculator className="order-panel-icon" size={16} strokeWidth={1.8} aria-hidden="true" />
              {translate("pos.sumTotal")}
            </dt>
            <dd>{formatMoney(sumTotal)}</dd>
          </div>
          <div className={showPayWarning ? "user-pay-row is-warning" : "user-pay-row"}>
            <dt>
              <Banknote className="order-panel-icon" size={16} strokeWidth={1.8} aria-hidden="true" />
              {translate("pos.userPay")}
              {showPayWarning ? (
                <span className="user-pay-warning" title={payWarning} aria-label={payWarning}>
                  <AlertTriangle size={16} strokeWidth={2} aria-hidden="true" />
                </span>
              ) : null}
            </dt>
            <dd>
              <input
                className={userPayInvalid ? "is-invalid" : ""}
                inputMode="decimal"
                aria-invalid={userPayInvalid}
                aria-describedby={showPayWarning ? "user-pay-hint" : undefined}
                value={draft.user_pay}
                onChange={(event) => onDraft({ user_pay: event.target.value })}
              />
            </dd>
            {showPayWarning ? (
              <p id="user-pay-hint" className="user-pay-hint">
                {payWarning}
              </p>
            ) : null}
          </div>
          <div className="total-row">
            <dt>
              <Coins className="order-panel-icon" size={16} strokeWidth={1.8} aria-hidden="true" />
              {translate("pos.payBack")}
            </dt>
            <dd>{payBack === null ? "—" : formatMoney(payBack)}</dd>
          </div>
        </dl>
        <div className="order-actions">
          <ButtonSecondary type="button" onClick={onCancel}>
            <X size={16} strokeWidth={2} aria-hidden="true" />
            {translate("pos.cancel")}
          </ButtonSecondary>
          <ButtonPrimary type="button" onClick={onSave}>
            <Save size={16} strokeWidth={2} aria-hidden="true" />
            {translate("pos.save")}
          </ButtonPrimary>
        </div>
      </div>
    </aside>
  );
}
