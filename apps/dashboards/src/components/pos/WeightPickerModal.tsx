"use client";

import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { BaseModal } from "@/components/modals/BaseModal";
import { useApp } from "@/context/AppContext";
import type { MenuItem } from "@/types";
import { getDisplayName } from "@/utils/menu";
import { formatMoney } from "@/utils/money";
import { formatWeightKg } from "@/utils/weight";

type Props = {
  item: MenuItem | null;
  onPick: (weightKg: number, price: number) => void;
  onClose: () => void;
};

export function WeightPickerModal({ item, onPick, onClose }: Props) {
  const { locale, translate } = useApp();
  const options = item?.weight_options ?? [];

  return (
    <BaseModal
      open={Boolean(item)}
      title={translate("pos.chooseWeight")}
      subtitle={item ? getDisplayName(item, locale) : undefined}
      size="sm"
      onClose={onClose}
      footer={
        <ButtonSecondary type="button" onClick={onClose}>
          {translate("modal.cancel")}
        </ButtonSecondary>
      }
    >
      <div className="grid gap-2">
        {options.map((option) => (
          <button
            key={`${option.weight_kg}-${option.price}`}
            className="summary-category"
            type="button"
            onClick={() => onPick(option.weight_kg, option.price)}
          >
            <span>{formatWeightKg(option.weight_kg)}</span>
            <span>{formatMoney(option.price)}</span>
          </button>
        ))}
      </div>
    </BaseModal>
  );
}
