"use client";

import { useEffect, useMemo, useState } from "react";
import { addOrder, countCompanyOrders, getOrder, peekNextReceiptId, updateOrder } from "@/api/order";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import type { MenuItem, OrderDraft, OrderItem, PaymentStatus } from "@/types";
import {
  localDateFromDateTimeInput,
  localDateTimeInputToUtcIso,
  nowDateTimeLocal,
  utcIsoToLocalDateTimeInput,
} from "@/utils/date";
import { createId } from "@/utils/id";
import { getDisplayName } from "@/utils/menu";
import { changeDue, lineTotal, parseMoney, sumItems, userPayIssue } from "@/utils/money";
import { stripWeightSuffix } from "@/utils/weight";
import { DEMO_MENU_CREATE_LIMIT, isDemoCreateLimitReached } from "@/utils/demoSession";

const emptyDraft = (): OrderDraft => ({
  receipt_id: "",
  pickup_datetime: nowDateTimeLocal(),
  user_pay: "",
  remarks: "",
  items: [],
  payment_status: "UNPAID",
  status: "PRE_ORDER",
});

export function useOrderForm(orderId?: string) {
  const { settings, setNotice, translate } = useApp();
  const { user } = useAuth();
  const [draft, setDraft] = useState<OrderDraft>(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoadError(null);
        if (orderId) {
          const existing = await getOrder(orderId);
          if (cancelled) return;
          setDraft({
            id: existing.id,
            receipt_id: existing.receipt_id,
            pickup_datetime: utcIsoToLocalDateTimeInput(existing.pickup_at),
            user_pay: existing.user_pay === null ? "" : String(existing.user_pay),
            remarks: existing.remarks,
            items: existing.items,
            payment_status: existing.payment_status,
            status: existing.status,
          });
          return;
        }

        const pickupDatetime = nowDateTimeLocal();
        const receipt =
          settings.receipt_id_mode === "AUTO"
            ? await peekNextReceiptId(localDateFromDateTimeInput(pickupDatetime))
            : "";
        if (!cancelled) setDraft({ ...emptyDraft(), pickup_datetime: pickupDatetime, receipt_id: receipt });
      } catch (error) {
        if (!cancelled) setLoadError(error instanceof Error ? error.message : "Unable to load order");
      }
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
      const weightKg = item.weights_enabled ? item.weight_kg ?? null : null;
      const weightUnit = weightKg == null ? null : item.weight_unit === "只" ? "只" : "kg";
      const unitPrice = item.price;
      const existing = current.items.find(
        (line) =>
          line.menu_item_id === item.id &&
          !line.remarks &&
          (line.weight_kg ?? null) === weightKg &&
          (line.weight_unit ?? null) === weightUnit,
      );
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
        item_name: stripWeightSuffix(getDisplayName(item, "en") || getDisplayName(item, "zh"), weightKg, weightUnit),
        quantity: 1,
        unit_price: unitPrice,
        line_total: unitPrice,
        selected_options: [],
        remarks: "",
        weight_kg: weightKg,
        weight_unit: weightUnit,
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

  function validate(payment?: PaymentStatus) {
    if (!draft.items.length) return translate("toast.needItems");
    if (!draft.receipt_id.trim()) return translate("toast.needReceipt");
    if (!draft.pickup_datetime) return translate("toast.needPickup");
    if (userPayIssue(userPay, sumTotal, payment)) return translate("toast.needPay");
    return null;
  }

  async function save(payment: PaymentStatus) {
    setSaving(true);
    try {
      const payload = {
        receipt_id: draft.receipt_id.trim(),
        pickup_at: localDateTimeInputToUtcIso(draft.pickup_datetime),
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
        if (isDemoCreateLimitReached(user, await countCompanyOrders())) {
          setNotice({
            tone: "error",
            message: translate("listing.demoOrderLimit", { count: DEMO_MENU_CREATE_LIMIT }),
          });
          return false;
        }
        await addOrder(payload);
        setNotice({ tone: "success", message: translate("toast.saved") });
      }
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Save failed";
      if (/already used|duplicate/i.test(message)) {
        return "DUPLICATE_RECEIPT";
      }
      if (/up to 10 orders/i.test(message)) {
        setNotice({
          tone: "error",
          message: translate("listing.demoOrderLimit", { count: DEMO_MENU_CREATE_LIMIT }),
        });
        return false;
      }
      setNotice({ tone: "error", message });
      return false;
    } finally {
      setSaving(false);
    }
  }

  return { draft, setDraft, sumTotal, userPay, payBack, addDish, updateLine, validate, save, saving, loadError };
}
