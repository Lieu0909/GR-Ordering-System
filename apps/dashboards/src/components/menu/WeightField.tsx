"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import type { WeightUnit } from "@/utils/weight";

type Props = {
  enabled: boolean;
  weightKg: string;
  unit: WeightUnit;
  onEnabled: (enabled: boolean) => void;
  onChange: (weightKg: string) => void;
  onUnitChange: (unit: WeightUnit) => void;
  compact?: boolean;
};

export function WeightField({ enabled, weightKg, unit, onEnabled, onChange, onUnitChange, compact = false }: Props) {
  const { translate } = useApp();
  const [draftEnabled, setDraftEnabled] = useState(enabled);
  const [draftWeight, setDraftWeight] = useState(weightKg);
  const [draftUnit, setDraftUnit] = useState<WeightUnit>(unit);
  const fieldClass =
    "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus-visible:ring-2 focus-visible:ring-[#F37021] dark:border-neutral-700 dark:bg-black dark:text-white";

  useEffect(() => {
    setDraftEnabled(enabled);
    setDraftWeight(weightKg);
    setDraftUnit(unit);
  }, [enabled, weightKg, unit]);

  function commit(nextEnabled: boolean, nextWeight: string, nextUnit: WeightUnit) {
    if (!nextEnabled) {
      onEnabled(false);
      return;
    }
    if (!(Number(nextWeight) > 0)) return;
    if (!enabled) onEnabled(true);
    if (nextWeight !== weightKg || !enabled) onChange(nextWeight);
    if (nextUnit !== unit) onUnitChange(nextUnit);
  }

  const showFields = compact ? draftEnabled : enabled;

  return (
    <div className={compact ? "menu-weight-field is-compact" : "grid gap-3 p-3"}>
      <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
        <input
          type="checkbox"
          checked={compact ? draftEnabled : enabled}
          onChange={(event) => {
            const next = event.target.checked;
            if (!compact) {
              onEnabled(next);
              return;
            }
            setDraftEnabled(next);
            if (!next) onEnabled(false);
            else if (Number(draftWeight) > 0) commit(true, draftWeight, draftUnit);
          }}
        />
        {compact ? <span className="sr-only">{translate("menu.enableWeights")}</span> : translate("menu.enableWeights")}
      </label>
      {showFields ? (
        <div className={compact ? "menu-weight-controls" : "grid gap-2 sm:grid-cols-[1fr_auto]"}>
          <label className={compact ? "menu-weight-input" : "text-sm text-neutral-700 dark:text-neutral-300"}>
            {compact ? null : translate("menu.weightSize")}
            <input
              className={compact ? "inline-edit-input" : fieldClass}
              inputMode="decimal"
              value={compact ? draftWeight : weightKg}
              placeholder={translate("menu.weightSize")}
              aria-label={translate("menu.weightSize")}
              onChange={(event) => {
                if (compact) setDraftWeight(event.target.value);
                else onChange(event.target.value);
              }}
              onBlur={() => {
                if (compact) commit(true, draftWeight, draftUnit);
              }}
              onKeyDown={(event) => {
                if (compact && event.key === "Enter") {
                  event.preventDefault();
                  commit(true, draftWeight, draftUnit);
                }
              }}
            />
          </label>
          <label className={compact ? "menu-weight-unit" : "text-sm text-neutral-700 dark:text-neutral-300"}>
            {compact ? <span className="sr-only">{translate("menu.weightUnit")}</span> : translate("menu.weightUnit")}
            <select
              className={compact ? "inline-edit-input" : fieldClass}
              value={compact ? draftUnit : unit}
              aria-label={translate("menu.weightUnit")}
              onChange={(event) => {
                const next = event.target.value === "只" ? "只" : "kg";
                if (compact) {
                  setDraftUnit(next);
                  commit(true, draftWeight, next);
                } else {
                  onUnitChange(next);
                }
              }}
            >
              <option value="kg">kg</option>
              <option value="只">只</option>
            </select>
          </label>
        </div>
      ) : compact ? (
        <span className="muted">{translate("menu.weightsOff")}</span>
      ) : null}
    </div>
  );
}
