"use client";

import { useEffect, useMemo, useState, type DragEvent, type FormEvent } from "react";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { OptionalRequestsSelect } from "@/components/menu/OptionalRequestsSelect";
import { WeightField } from "@/components/menu/WeightField";
import { BaseModal } from "@/components/modals/BaseModal";
import { DishVisual } from "@/components/pos/DishVisual";
import { useApp } from "@/context/AppContext";
import { sortByAlphabetOrPinyin } from "@/lib/sort";
import type { MenuCategory, MenuItem, MenuOption } from "@/types";
import { fileToCompressedDataUrl } from "@/utils/image";
import { englishName, getDisplayName, hasAtLeastOneName, menuItemImageSrc } from "@/utils/menu";
import { formatMoney, parseMoney } from "@/utils/money";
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
  };
}

export function MenuItemModal({ open, item, categories, options, onClose, onSave }: Props) {
  const { locale, translate } = useApp();
  const defaultOptionIds = options.filter((option) => option.is_active).map((option) => option.id);
  const sortedCategories = useMemo(
    () => sortByAlphabetOrPinyin(categories, (category) => getDisplayName(category, locale), { locale }),
    [categories, locale],
  );
  const [draft, setDraft] = useState<MenuItemDraft>(emptyDraft(categories[0]?.id ?? "", defaultOptionIds));
  const [saving, setSaving] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setSaving(false);
    const fallback = options.filter((option) => option.is_active).map((option) => option.id);
    setDraft(item ? draftFromItem(item, fallback) : emptyDraft(sortedCategories[0]?.id ?? categories[0]?.id ?? "", fallback));
  }, [open, item, categories, options, sortedCategories]);

  async function applyFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const imageUrl = await fileToCompressedDataUrl(file);
    setDraft((current) => ({ ...current, image_url: imageUrl }));
  }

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

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragOver(false);
    void applyFile(event.dataTransfer.files[0]);
  }

  const previewSrc = menuItemImageSrc(draft);
  const previewLabel = getDisplayName(draft, locale) || translate("menu.uploadPicture");
  const fieldClass =
    "mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus-visible:ring-2 focus-visible:ring-[#F37021] dark:border-neutral-700 dark:bg-black dark:text-white";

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
        <label className="text-sm text-neutral-700 dark:text-neutral-300">
          {translate("menu.chineseName")}
          <input
            className={fieldClass}
            value={draft.name_zh}
            onChange={(event) => setDraft((current) => ({ ...current, name_zh: event.target.value }))}
            placeholder={translate("menu.chineseName")}
            autoFocus
          />
        </label>
        <label className="text-sm text-neutral-700 dark:text-neutral-300">
          {translate("menu.englishName")}
          <input
            className={fieldClass}
            value={draft.name_en}
            onChange={(event) => setDraft((current) => ({ ...current, name_en: event.target.value }))}
            placeholder={translate("menu.englishName")}
          />
        </label>
      </div>
      <label
        className={`upload-dropzone ${dragOver ? "is-dragover" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        <span>{translate("menu.uploadPicture")}</span>
        <input
          type="file"
          accept="image/*"
          onChange={(event) => {
            void applyFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <div className="upload-preview">
          <DishVisual image={draft.image} imageUrl={previewSrc || draft.image_url} label={previewLabel} />
        </div>
        <small className="muted">{translate("menu.uploadHint")}</small>
      </label>
      <div className="grid gap-4 p-3 sm:grid-cols-2">
        <label className="text-sm text-neutral-700 dark:text-neutral-300">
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
        <label className="text-sm text-neutral-700 dark:text-neutral-300">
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
