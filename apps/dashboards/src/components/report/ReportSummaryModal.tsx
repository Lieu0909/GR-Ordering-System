"use client";

import { useEffect, useState } from "react";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { BaseModal } from "@/components/modals/BaseModal";
import { useApp } from "@/context/AppContext";
import { getDisplayName } from "@/utils/menu";

export type SummaryCategory = {
  id: string;
  name_en: string;
  name_zh: string;
  quantity: number;
  items: Array<{
    id: string;
    name_en: string;
    name_zh: string;
    quantity: number;
  }>;
};

type Props = {
  open: boolean;
  groups: SummaryCategory[];
  onClose: () => void;
};

export function ReportSummaryModal({ open, groups, onClose }: Props) {
  const { locale, translate } = useApp();
  const [expanded, setExpanded] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setExpanded(groups.map((group) => group.id));
  }, [open, groups]);

  function toggle(id: string) {
    setExpanded((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  }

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
      <ul className="summary-list">
        {groups.map((group) => {
          const openGroup = expanded.includes(group.id);
          return (
            <li key={group.id}>
              <button className="summary-category" type="button" onClick={() => toggle(group.id)} aria-expanded={openGroup}>
                <span>
                  {getDisplayName(group, locale)} × {group.quantity}
                </span>
                <span>{openGroup ? "▴" : "▾"}</span>
              </button>
              {openGroup ? (
                <ul className="summary-items">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      • {getDisplayName(item, locale)} × {item.quantity}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </BaseModal>
  );
}
