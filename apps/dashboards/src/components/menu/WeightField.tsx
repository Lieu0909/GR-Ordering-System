"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";
import { formatWeightUnitLabel, type WeightUnit } from "@/utils/weight";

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
  const { locale, translate } = useApp();
  const [draftEnabled, setDraftEnabled] = useState(enabled);
  const [draftWeight, setDraftWeight] = useState(weightKg);
  const [draftUnit, setDraftUnit] = useState<WeightUnit>(unit);
  const fieldClass = FIELD_CLASS.replace("mt-1 ", "");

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
      <label className={`flex items-center gap-2 ${FIELD_LABEL_CLASS}`}>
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
          <label className={compact ? "menu-weight-input" : FIELD_LABEL_CLASS}>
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
          <label className={compact ? "menu-weight-unit" : FIELD_LABEL_CLASS}>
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
              <option value="kg">{formatWeightUnitLabel("kg", locale)}</option>
              <option value="只">{formatWeightUnitLabel("只", locale)}</option>
            </select>
          </label>
        </div>
      ) : compact ? (
        <span className="muted">{translate("menu.weightsOff")}</span>
      ) : null}
    </div>
  );
}
