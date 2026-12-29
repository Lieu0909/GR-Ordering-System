"use client";

import { useApp } from "@/context/AppContext";
import type { MenuWeightOption } from "@/types";

type DraftWeight = {
  weight_kg: string;
  price: string;
};

type Props = {
  enabled: boolean;
  options: DraftWeight[];
  onEnabled: (enabled: boolean) => void;
  onChange: (options: DraftWeight[]) => void;
};

export function draftsFromWeights(options: MenuWeightOption[] | undefined): DraftWeight[] {
  return (options ?? []).map((option) => ({
    weight_kg: String(option.weight_kg),
    price: option.price.toFixed(2),
  }));
}

export function WeightOptionsEditor({ enabled, options, onEnabled, onChange }: Props) {
  const { translate } = useApp();
  const fieldClass =
    "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus-visible:ring-2 focus-visible:ring-[#F37021] dark:border-neutral-700 dark:bg-black dark:text-white";

  return (
    <div className="grid gap-3 p-3">
      <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
        <input type="checkbox" checked={enabled} onChange={(event) => onEnabled(event.target.checked)} />
        {translate("menu.enableWeights")}
      </label>
      {enabled ? (
        <div className="grid gap-2">
          {options.map((option, index) => (
            <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input
                className={fieldClass}
                inputMode="decimal"
                value={option.weight_kg}
                placeholder={translate("menu.weightKg")}
                aria-label={translate("menu.weightKg")}
                onChange={(event) =>
                  onChange(options.map((entry, entryIndex) => (entryIndex === index ? { ...entry, weight_kg: event.target.value } : entry)))
                }
              />
              <input
                className={fieldClass}
                inputMode="decimal"
                value={option.price}
                placeholder={translate("menu.price")}
                aria-label={translate("menu.price")}
                onChange={(event) =>
                  onChange(options.map((entry, entryIndex) => (entryIndex === index ? { ...entry, price: event.target.value } : entry)))
                }
              />
              <button
                className="icon-btn danger"
                type="button"
                aria-label={translate("menu.delete")}
                onClick={() => onChange(options.filter((_, entryIndex) => entryIndex !== index))}
              >
                ×
              </button>
            </div>
          ))}
          <button
            className="text-btn"
            type="button"
            onClick={() => onChange([...options, { weight_kg: "", price: "" }])}
          >
            + {translate("menu.addWeight")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
