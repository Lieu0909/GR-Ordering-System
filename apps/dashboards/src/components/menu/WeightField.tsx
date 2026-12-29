"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";

type Props = {
  enabled: boolean;
  weightKg: string;
  onEnabled: (enabled: boolean) => void;
  onChange: (weightKg: string) => void;
  compact?: boolean;
};

export function WeightField({ enabled, weightKg, onEnabled, onChange, compact = false }: Props) {
  const { translate } = useApp();
  const [draftEnabled, setDraftEnabled] = useState(enabled);
  const [draftWeight, setDraftWeight] = useState(weightKg);
  const fieldClass =
    "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus-visible:ring-2 focus-visible:ring-[#F37021] dark:border-neutral-700 dark:bg-black dark:text-white";

  useEffect(() => {
    setDraftEnabled(enabled);
    setDraftWeight(weightKg);
  }, [enabled, weightKg]);

  function commit(nextEnabled: boolean, nextWeight: string) {
    if (!nextEnabled) {
      onEnabled(false);
      return;
    }
    if (!(Number(nextWeight) > 0)) return;
    if (!enabled) onEnabled(true);
    if (nextWeight !== weightKg || !enabled) onChange(nextWeight);
  }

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
            else if (Number(draftWeight) > 0) commit(true, draftWeight);
          }}
        />
        {compact ? <span className="sr-only">{translate("menu.enableWeights")}</span> : translate("menu.enableWeights")}
      </label>
      {(compact ? draftEnabled : enabled) ? (
        <label className={compact ? "menu-weight-input" : "text-sm text-neutral-700 dark:text-neutral-300"}>
          {compact ? null : translate("menu.weightKg")}
          <input
            className={compact ? "inline-edit-input" : fieldClass}
            inputMode="decimal"
            value={compact ? draftWeight : weightKg}
            placeholder={translate("menu.weightKg")}
            aria-label={translate("menu.weightKg")}
            onChange={(event) => {
              if (compact) setDraftWeight(event.target.value);
              else onChange(event.target.value);
            }}
            onBlur={() => {
              if (compact) commit(true, draftWeight);
            }}
            onKeyDown={(event) => {
              if (compact && event.key === "Enter") {
                event.preventDefault();
                commit(true, draftWeight);
              }
            }}
          />
        </label>
      ) : compact ? (
        <span className="muted">{translate("menu.weightsOff")}</span>
      ) : null}
    </div>
  );
}
