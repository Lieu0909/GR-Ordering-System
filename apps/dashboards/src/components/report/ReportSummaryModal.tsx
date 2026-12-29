"use client";

import { useEffect, useState } from "react";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { BaseModal } from "@/components/modals/BaseModal";
import { useApp } from "@/context/AppContext";
import { getDisplayName } from "@/utils/menu";
import { formatWeightBreakdown, formatWeightKg, itemNameWithWeight, roundWeightKg } from "@/utils/weight";

export type SummaryCategory = {
  id: string;
  name_en: string;
  name_zh: string;
  quantity: number;
  weight_kg?: number;
  items: Array<{
    id: string;
    name_en: string;
    name_zh: string;
    quantity: number;
    weight_kg?: number;
    weights?: Array<{ weight_kg: number; quantity: number }>;
  }>;
};

type Props = {
  open: boolean;
  groups: SummaryCategory[];
  weightTotal?: number;
  onClose: () => void;
};

export function ReportSummaryModal({ open, groups, weightTotal = 0, onClose }: Props) {
  const { locale, translate } = useApp();
  const [expanded, setExpanded] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setExpanded(groups.map((group) => group.id));
  }, [open, groups]);

  function toggle(id: string) {
    setExpanded((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  }

  const overallWeight = roundWeightKg(weightTotal || groups.reduce((sum, group) => sum + (group.weight_kg ?? 0), 0));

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
      {overallWeight > 0 ? (
        <p className="summary-weight-total">
          {translate("report.weightTotal")}: {formatWeightKg(overallWeight)}
        </p>
      ) : null}
      <ul className="summary-list">
        {groups.map((group) => {
          const openGroup = expanded.includes(group.id);
          const groupWeight = roundWeightKg(group.weight_kg ?? 0);
          return (
            <li key={group.id}>
              <button className="summary-category" type="button" onClick={() => toggle(group.id)} aria-expanded={openGroup}>
                <span>
                  {getDisplayName(group, locale)} × {group.quantity}
                  {groupWeight > 0 ? ` · ${formatWeightKg(groupWeight)}` : ""}
                </span>
                <span>{openGroup ? "▴" : "▾"}</span>
              </button>
              {openGroup ? (
                <ul className="summary-items">
                  {group.items.map((item) => {
                    const breakdown = formatWeightBreakdown(item.weights ?? []);
                    return (
                      <li key={item.id}>
                        • {itemNameWithWeight(getDisplayName(item, locale), item.weights?.[0]?.weight_kg ?? null)}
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
