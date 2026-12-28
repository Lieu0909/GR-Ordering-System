"use client";

import { useEffect, useMemo, useState } from "react";
import { addOrder, getOrder, peekNextReceiptId, updateOrder } from "@/api/order";
import { useApp } from "@/context/AppContext";
import type { MenuItem, OrderDraft, OrderItem, PaymentStatus } from "@/types";
import { nowTime, todayIso } from "@/utils/date";
import { createId } from "@/utils/id";
import { changeDue, lineTotal, parseMoney, sumItems } from "@/utils/money";
import { isDuplicateReceipt } from "@/utils/receipt";

const emptyDraft = (): OrderDraft => ({
  receipt_id: "",
  pickup_date: todayIso(),
  pickup_time: nowTime(),
  user_pay: "",
  remarks: "",
  items: [],
  payment_status: "UNPAID",
  status: "PRE_ORDER",
});

export function useOrderForm(orderId?: string) {
  const { settings, orders, refreshOrders, setNotice, translate } = useApp();
  const [draft, setDraft] = useState<OrderDraft>(emptyDraft);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (orderId) {
        const existing = await getOrder(orderId);
        if (!existing || cancelled) return;
        setDraft({
          id: existing.id,
          receipt_id: existing.receipt_id,
          pickup_date: existing.pickup_date,
          pickup_time: existing.pickup_time.slice(0, 5),
          user_pay: existing.user_pay === null ? "" : String(existing.user_pay),
          remarks: existing.remarks,
          items: existing.items,
          payment_status: existing.payment_status,
          status: existing.status,
        });
        return;
      }

      const receipt =
        settings.receipt_id_mode === "AUTO" ? await peekNextReceiptId(todayIso()) : "";
      if (!cancelled) setDraft({ ...emptyDraft(), receipt_id: receipt });
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId, settings.receipt_id_mode]);

  const sumTotal = useMemo(() => sumItems(draft.items), [draft.items]);
  const userPay = parseMoney(draft.user_pay);
  const payBack = changeDue(userPay, sumTotal);

  function addDish(item: MenuItem) {
    setDraft((current) => {
      const existing = current.items.find((line) => line.menu_item_id === item.id && !line.remarks);
      if (existing) {
        return {
          ...current,
          items: current.items.map((line) =>
            line.id === existing.id
              ? { ...line, quantity: line.quantity + 1, line_total: lineTotal(line.unit_price, line.quantity + 1) }
              : line,
          ),
        };
      }
      const line: OrderItem = {
        id: createId("line"),
        menu_item_id: item.id,
        item_name: item.name_en || item.name,
        quantity: 1,
        unit_price: item.price,
        line_total: item.price,
        selected_options: [],
        remarks: "",
      };
      return { ...current, items: [...current.items, line] };
    });
  }

  function updateLine(id: string, patch: Partial<OrderItem>) {
    setDraft((current) => ({
      ...current,
      items: current.items.map((line) => {
        if (line.id !== id) return line;
        const next = { ...line, ...patch };
        next.line_total = lineTotal(next.unit_price, next.quantity);
        return next;
      }),
    }));
  }

  function validate() {
    if (!draft.items.length) return translate("toast.needItems");
    if (!draft.receipt_id.trim()) return translate("toast.needReceipt");
    if (!draft.pickup_date || !draft.pickup_time) return translate("toast.needPickup");
    if (userPay !== null && userPay < sumTotal) return translate("toast.needPay");
    if (isDuplicateReceipt(draft.receipt_id, orders, draft.id)) return "DUPLICATE_RECEIPT";
    return null;
  }

  async function save(payment: PaymentStatus) {
    setSaving(true);
    try {
      const payload = {
        receipt_id: draft.receipt_id.trim(),
        pickup_date: draft.pickup_date,
        pickup_time: draft.pickup_time,
        user_pay: userPay,
        remarks: draft.remarks,
        items: draft.items,
        payment_status: payment,
        status: draft.status,
      };
      if (draft.id) {
        await updateOrder(draft.id, payload);
        setNotice({ tone: "success", message: translate("toast.updated") });
      } else {
        await addOrder(payload);
        setNotice({ tone: "success", message: translate("toast.saved") });
      }
      await refreshOrders();
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Save failed";
      setNotice({ tone: "error", message });
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { draft, setDraft, sumTotal, userPay, payBack, addDish, updateLine, validate, save, saving };
}
