"use client";

import { useEffect, useState, type DragEvent, type FormEvent } from "react";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { DishVisual } from "@/components/pos/DishVisual";
import { useApp } from "@/context/AppContext";
import type { MenuCategory, MenuItem } from "@/types";
import { localizedName } from "@/utils/i18n";
import { fileToCompressedDataUrl } from "@/utils/image";
import { englishName, menuItemImageSrc } from "@/utils/menu";
import { formatMoney, parseMoney } from "@/utils/money";

export type MenuItemDraft = {
  name_en: string;
  name_zh: string;
  price: string;
  category_id: string;
  image: string;
  image_url: string;
};

type Props = {
  open: boolean;
  item: MenuItem | null;
  categories: MenuCategory[];
  onClose: () => void;
  onSave: (draft: MenuItemDraft) => Promise<void>;
};

function emptyDraft(categoryId: string): MenuItemDraft {
  return {
    name_en: "",
    name_zh: "",
    price: "8.50",
    category_id: categoryId,
    image: "soy-chicken",
    image_url: "",
  };
}

function draftFromItem(item: MenuItem): MenuItemDraft {
  return {
    name_en: englishName(item),
    name_zh: item.name_zh,
    price: item.price.toFixed(2),
    category_id: item.category_id,
    image: item.image,
    image_url: item.image_url ?? "",
  };
}

export function MenuItemModal({ open, item, categories, onClose, onSave }: Props) {
  const { locale, translate } = useApp();
  const [draft, setDraft] = useState<MenuItemDraft>(emptyDraft(categories[0]?.id ?? ""));
  const [saving, setSaving] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setSaving(false);
    setDraft(item ? draftFromItem(item) : emptyDraft(categories[0]?.id ?? ""));
  }, [open, item, categories]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function applyFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const imageUrl = await fileToCompressedDataUrl(file);
    setDraft((current) => ({ ...current, image_url: imageUrl }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nameEn = draft.name_en.trim();
    const nameZh = draft.name_zh.trim();
    const price = parseMoney(draft.price);
    if (!nameEn || !nameZh) {
      setError(translate("menu.needNames"));
      return;
    }
    if (price === null || price < 0) {
      setError(translate("menu.needPrice"));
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
  const previewLabel = draft.name_en || draft.name_zh || translate("menu.uploadPicture");

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <form
        className="modal-card menu-item-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="menu-item-modal-title"
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h2 id="menu-item-modal-title">{item ? translate("menu.editItem") : translate("menu.createItem")}</h2>
        <div className="split-fields">
          <label>
            {translate("menu.chineseName")}
            <input
              value={draft.name_zh}
              onChange={(event) => setDraft((current) => ({ ...current, name_zh: event.target.value }))}
              placeholder={translate("menu.chineseName")}
              autoFocus
            />
          </label>
          <label>
            {translate("menu.englishName")}
            <input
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
        <div className="split-fields">
          <label>
            {translate("menu.price")}
            <input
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
          <label>
            {translate("menu.category")}
            <select
              value={draft.category_id}
              onChange={(event) => setDraft((current) => ({ ...current, category_id: event.target.value }))}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {localizedName(locale, category)}
                </option>
              ))}
            </select>
          </label>
        </div>
        {error ? <p className="form-error">{error}</p> : null}
        <div className="modal-actions">
          <ButtonSecondary type="button" onClick={onClose}>
            {translate("modal.cancel")}
          </ButtonSecondary>
          <ButtonPrimary type="submit" disabled={saving}>
            {translate("menu.save")}
          </ButtonPrimary>
        </div>
      </form>
    </div>
  );
}
