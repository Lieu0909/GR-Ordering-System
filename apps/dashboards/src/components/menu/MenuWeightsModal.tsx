"use client";

import { useEffect, useState } from "react";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { draftsFromWeights, WeightOptionsEditor } from "@/components/menu/WeightOptionsEditor";
import { BaseModal } from "@/components/modals/BaseModal";
import { useApp } from "@/context/AppContext";
import type { MenuItem } from "@/types";
import { getDisplayName } from "@/utils/menu";
import { parseMoney } from "@/utils/money";

type Props = {
  item: MenuItem | null;
  onClose: () => void;
  onSave: (item: MenuItem, patch: { weights_enabled: boolean; weight_options: Array<{ weight_kg: number; price: number }> }) => Promise<void>;
};

export function MenuWeightsModal({ item, onClose, onSave }: Props) {
  const { locale, translate } = useApp();
  const [enabled, setEnabled] = useState(false);
  const [options, setOptions] = useState(draftsFromWeights([]));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!item) return;
    setEnabled(Boolean(item.weights_enabled));
    setOptions(draftsFromWeights(item.weight_options).length ? draftsFromWeights(item.weight_options) : [{ weight_kg: "", price: "" }]);
    setError("");
    setSaving(false);
  }, [item]);

  async function save() {
    if (!item) return;
    const parsed = options
      .map((option) => ({
        weight_kg: Number(option.weight_kg),
        price: parseMoney(option.price),
      }))
      .filter((option) => option.weight_kg || option.price !== null);
    if (enabled) {
      if (!parsed.length || parsed.some((option) => !Number.isFinite(option.weight_kg) || option.weight_kg <= 0 || option.price === null)) {
        setError(translate("menu.needWeights"));
        return;
      }
    }
    setSaving(true);
    try {
      await onSave(item, {
        weights_enabled: enabled,
        weight_options: parsed.map((option) => ({ weight_kg: option.weight_kg, price: option.price ?? 0 })),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <BaseModal
      open={Boolean(item)}
      title={translate("menu.weights")}
      subtitle={item ? getDisplayName(item, locale) : undefined}
      size="md"
      onClose={onClose}
      footer={
        <>
          <ButtonSecondary type="button" onClick={onClose}>
            {translate("modal.cancel")}
          </ButtonSecondary>
          <ButtonPrimary type="button" loading={saving} onClick={() => void save()}>
            {translate("menu.save")}
          </ButtonPrimary>
        </>
      }
    >
      <WeightOptionsEditor enabled={enabled} options={options} onEnabled={setEnabled} onChange={setOptions} />
      {error ? <p className="form-error">{error}</p> : null}
    </BaseModal>
  );
}
