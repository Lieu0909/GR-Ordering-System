"use client";

import { useEffect, useState } from "react";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { BaseModal } from "@/components/modals/BaseModal";
import { useApp } from "@/context/AppContext";
import { getDisplayName } from "@/utils/menu";
import {
  formatUnitTotals,
  formatWeightBreakdown,
  itemNameWithWeight,
} from "@/utils/weight";

export type SummaryCategory = {
  id: string;
  name_en: string;
  name_zh: string;
  quantity: number;
  weight_kg?: number;
  unit_totals?: { kg?: number; 只?: number };
  items: Array<{
    id: string;
    name_en: string;
    name_zh: string;
    quantity: number;
    weight_kg?: number;
    unit_totals?: { kg?: number; 只?: number };
    weights?: Array<{ weight_kg: number; quantity: number; weight_unit?: "kg" | "只" | string | null }>;
  }>;
};

type Props = {
  open: boolean;
  groups: SummaryCategory[];
  weightTotal?: number;
  unitTotals?: { kg?: number; 只?: number };
  onClose: () => void;
};

export function ReportSummaryModal({ open, groups, weightTotal = 0, unitTotals, onClose }: Props) {
  const { locale, translate } = useApp();
  const [expanded, setExpanded] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setExpanded(groups.map((group) => group.id));
  }, [open, groups]);

  function toggle(id: string) {
    setExpanded((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  }

  const overall = formatUnitTotals(unitTotals ?? { kg: weightTotal, 只: 0 }, locale);

  return (
    <BaseModal
      open={open}
      title={translate("report.summary")}
      size="lg"
      onClose={onClose}
      footer={
        <ButtonSecondary type="button" onClick={onClose}>
          {translate("modal.close")}
        </ButtonSecondary>
      }
    >
      {groups.length === 0 ? <p className="muted">{translate("report.empty")}</p> : null}
      {overall ? (
        <p className="summary-weight-total">
          {translate("report.weightTotal")}: {overall}
        </p>
      ) : null}
      <ul className="summary-list">
        {groups.map((group) => {
          const openGroup = expanded.includes(group.id);
          const groupWeight = formatUnitTotals(group.unit_totals ?? { kg: group.weight_kg ?? 0, 只: 0 }, locale);
          return (
            <li key={group.id}>
              <button className="summary-category" type="button" onClick={() => toggle(group.id)} aria-expanded={openGroup}>
                <span>
                  {getDisplayName(group, locale)} × {group.quantity}
                  {groupWeight ? ` · ${groupWeight}` : ""}
                </span>
                <span>{openGroup ? "▴" : "▾"}</span>
              </button>
              {openGroup ? (
                <ul className="summary-items">
                  {group.items.map((item) => {
                    const breakdown = formatWeightBreakdown(item.weights ?? [], locale);
                    const first = item.weights?.[0];
                    return (
                      <li key={item.id}>
                        • {itemNameWithWeight(getDisplayName(item, locale), first?.weight_kg ?? null, first?.weight_unit, locale)}
                        {breakdown ? `  ${breakdown}` : ` × ${item.quantity}`}
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </BaseModal>
  );
}
