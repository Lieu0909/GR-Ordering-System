"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { ImageUploadField } from "@/components/common/ImageUploadField";
import { OptionalRequestsSelect } from "@/components/menu/OptionalRequestsSelect";
import { WeightField } from "@/components/menu/WeightField";
import { BaseModal } from "@/components/modals/BaseModal";
import { useApp } from "@/context/AppContext";
import type { MenuCategory, MenuItem, MenuOption } from "@/types";
import { parseMenuSequence, sortCategoriesBySequence } from "@/utils/categorySequence";
import { DISH_IMAGE_ASPECT } from "@/utils/image";
import { englishName, getDisplayName, hasAtLeastOneName, menuItemImageSrc } from "@/utils/menu";
import { formatMoney, parseMoney } from "@/utils/money";
import { FIELD_CLASS, FIELD_LABEL_CLASS } from "@/styles/formStyles";
import { stripWeightSuffix } from "@/utils/weight";

export type MenuItemDraft = {
  name_en: string;
  name_zh: string;
  price: string;
  category_id: string;
  image: string;
  image_url: string;
  option_ids: string[];
  weights_enabled: boolean;
  weight_kg: string;
  weight_unit: "kg" | "只";
  sort_order: string;
};

type Props = {
  open: boolean;
  item: MenuItem | null;
  categories: MenuCategory[];
  options: MenuOption[];
  onClose: () => void;
  onSave: (draft: MenuItemDraft) => Promise<void>;
};

function emptyDraft(categoryId: string, optionIds: string[]): MenuItemDraft {
  return {
    name_en: "",
    name_zh: "",
    price: "8.50",
    category_id: categoryId,
    image: "soy-chicken",
    image_url: "",
    option_ids: optionIds,
    weights_enabled: false,
    weight_kg: "",
    weight_unit: "kg",
    sort_order: "",
  };
}

function draftFromItem(item: MenuItem, fallbackOptionIds: string[]): MenuItemDraft {
  return {
    name_en: englishName(item),
    name_zh: item.name_zh ?? "",
    price: item.price.toFixed(2),
    category_id: item.category_id,
    image: item.image,
    image_url: item.image_url ?? "",
    option_ids: item.option_ids ?? fallbackOptionIds,
    weights_enabled: Boolean(item.weights_enabled),
    weight_kg: item.weight_kg == null ? "" : String(item.weight_kg),
    weight_unit: item.weight_unit === "只" ? "只" : "kg",
    sort_order: String(item.sort_order ?? 0),
  };
}

export function MenuItemModal({ open, item, categories, options, onClose, onSave }: Props) {
  const { locale, translate } = useApp();
  const defaultOptionIds = options.filter((option) => option.is_active).map((option) => option.id);
  const sortedCategories = useMemo(
    () => sortCategoriesBySequence(categories, locale),
    [categories, locale],
  );
  const [draft, setDraft] = useState<MenuItemDraft>(emptyDraft(categories[0]?.id ?? "", defaultOptionIds));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setSaving(false);
    const fallback = options.filter((option) => option.is_active).map((option) => option.id);
    setDraft(item ? draftFromItem(item, fallback) : emptyDraft(sortedCategories[0]?.id ?? categories[0]?.id ?? "", fallback));
  }, [open, item, categories, options, sortedCategories]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const weightKg = draft.weights_enabled ? Number(draft.weight_kg) : null;
    const nameEn = stripWeightSuffix(draft.name_en.trim(), weightKg, draft.weight_unit);
    const nameZh = stripWeightSuffix(draft.name_zh.trim(), weightKg, draft.weight_unit);
    const price = parseMoney(draft.price);
    if (!hasAtLeastOneName(nameEn, nameZh)) {
      setError(translate("menu.needNames"));
      return;
    }
    if (price === null || price < 0) {
      setError(translate("menu.needPrice"));
      return;
    }
    if (!draft.category_id) {
      setError(translate("menu.needCategory"));
      return;
    }
    if (draft.weights_enabled && !(Number(draft.weight_kg) > 0)) {
      setError(translate("menu.needWeights"));
      return;
    }
    if (draft.sort_order.trim() && parseMenuSequence(draft.sort_order) === null) {
      setError(translate("menu.needSequence"));
      return;
    }
    setSaving(true);
    try {
      await onSave({
        ...draft,
        name_en: nameEn,
        name_zh: nameZh,
        price: price.toFixed(2),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  const previewSrc = menuItemImageSrc(draft);
  const previewLabel = getDisplayName(draft, locale) || translate("menu.uploadPicture");
  const fieldClass = FIELD_CLASS;

  return (
    <BaseModal
      open={open}
      title={item ? translate("menu.editItem") : translate("menu.createItem")}
      size="lg"
      onClose={onClose}
      asForm
      onSubmit={handleSubmit}
      footer={
        <>
          <ButtonSecondary type="button" onClick={onClose}>
            {translate("modal.cancel")}
          </ButtonSecondary>
          <ButtonPrimary type="submit" loading={saving}>
            {translate("menu.save")}
          </ButtonPrimary>
        </>
      }
    >
      <div className="grid gap-4 p-3 sm:grid-cols-2">
        <label className={FIELD_LABEL_CLASS}>
          {translate("menu.chineseName")}
          <input
            className={fieldClass}
            value={draft.name_zh}
            onChange={(event) => setDraft((current) => ({ ...current, name_zh: event.target.value }))}
            placeholder={translate("menu.chineseName")}
            autoFocus
          />
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("menu.englishName")}
          <input
            className={fieldClass}
            value={draft.name_en}
            onChange={(event) => setDraft((current) => ({ ...current, name_en: event.target.value }))}
            placeholder={translate("menu.englishName")}
          />
        </label>
      </div>
      <ImageUploadField
        label={translate("menu.uploadPicture")}
        value={previewSrc || draft.image_url}
        previewAlt={previewLabel}
        emptyLabel={translate("menu.uploadPicture")}
        hint={translate("menu.uploadHint")}
        aspect={DISH_IMAGE_ASPECT}
        onChange={(image_url) => setDraft((current) => ({ ...current, image_url }))}
      />
      <div className="grid gap-4 p-3 sm:grid-cols-2">
        <label className={FIELD_LABEL_CLASS}>
          {translate("menu.price")}
          <input
            className={fieldClass}
            inputMode="decimal"
            value={draft.price}
            onChange={(event) => setDraft((current) => ({ ...current, price: event.target.value }))}
            onBlur={() => {
              const parsed = parseMoney(draft.price);
              if (parsed !== null) setDraft((current) => ({ ...current, price: parsed.toFixed(2) }));
            }}
            placeholder={formatMoney(0)}
          />
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("menu.category")}
          <select
            className={fieldClass}
            value={draft.category_id}
            onChange={(event) => setDraft((current) => ({ ...current, category_id: event.target.value }))}
          >
            {sortedCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {getDisplayName(category, locale)}
              </option>
            ))}
          </select>
        </label>
        <label className={FIELD_LABEL_CLASS}>
          {translate("menu.sequence")}
          <input
            className={fieldClass}
            inputMode="numeric"
            value={draft.sort_order}
            onChange={(event) => setDraft((current) => ({ ...current, sort_order: event.target.value }))}
            placeholder={translate("menu.sequence")}
          />
        </label>
      </div>
      <OptionalRequestsSelect
        options={options}
        value={draft.option_ids}
        onChange={(option_ids) => setDraft((current) => ({ ...current, option_ids }))}
      />
      <WeightField
        enabled={draft.weights_enabled}
        weightKg={draft.weight_kg}
        unit={draft.weight_unit}
        onEnabled={(weights_enabled) =>
          setDraft((current) => ({
            ...current,
            weights_enabled,
          }))
        }
        onChange={(weight_kg) => setDraft((current) => ({ ...current, weight_kg }))}
        onUnitChange={(weight_unit) => setDraft((current) => ({ ...current, weight_unit }))}
      />
      {error ? <p className="form-error">{error}</p> : null}
    </BaseModal>
  );
}
