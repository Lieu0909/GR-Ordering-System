"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { BaseModal } from "@/components/modals/BaseModal";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { FIELD_CLASS } from "@/styles/formStyles";
import type { MenuCategory } from "@/types";
import { parseCategorySequence, sortCategoriesBySequence } from "@/utils/categorySequence";
import { DEMO_MENU_CREATE_LIMIT, isDemoCreateLimitReached } from "@/utils/demoSession";
import { chineseName, englishName, hasAtLeastOneName } from "@/utils/menu";

export type CategoryDraft = {
  name_en: string;
  name_zh: string;
  sort_order: string;
};

type Props = {
  open: boolean;
  categories: MenuCategory[];
  onClose: () => void;
  onSave: (id: string, draft: { name_en: string; name_zh: string; sort_order: number }) => Promise<void>;
  onCreate: (draft: { name_en: string; name_zh: string; sort_order?: number }) => Promise<void>;
  onReorder: (ids: string[]) => Promise<void>;
  onDelete: (category: MenuCategory) => void;
};

function draftFromCategory(category: MenuCategory): CategoryDraft {
  return {
    name_en: englishName(category),
    name_zh: chineseName(category),
    sort_order: String(category.sort_order ?? 0),
  };
}

export function CategoriesModal({
  open,
  categories,
  onClose,
  onSave,
  onCreate,
  onReorder,
  onDelete,
}: Props) {
  const { locale, translate, setNotice } = useApp();
  const { user } = useAuth();
  const newEnglishRef = useRef<HTMLInputElement>(null);
  const [drafts, setDrafts] = useState<Record<string, CategoryDraft>>({});
  const [adding, setAdding] = useState(false);
  const [newRow, setNewRow] = useState<CategoryDraft>({ name_en: "", name_zh: "", sort_order: "" });
  const [error, setError] = useState("");
  const createBlockedMessage = isDemoCreateLimitReached(user, categories.length)
    ? translate("menu.demoCategoryLimit", { count: DEMO_MENU_CREATE_LIMIT })
    : undefined;

  const orderedCategories = useMemo(
    () => sortCategoriesBySequence(categories, locale),
    [categories, locale],
  );

  useEffect(() => {
    if (!open) return;
    const next: Record<string, CategoryDraft> = {};
    for (const category of categories) next[category.id] = draftFromCategory(category);
    setDrafts(next);
    setAdding(false);
    setNewRow({ name_en: "", name_zh: "", sort_order: "" });
    setError("");
  }, [open, categories]);

  useEffect(() => {
    if (adding) newEnglishRef.current?.focus();
  }, [adding]);

  async function saveExisting(category: MenuCategory) {
    const draft = drafts[category.id];
    if (!draft) return;
    const nameEn = draft.name_en.trim();
    const nameZh = draft.name_zh.trim();
    const sortOrder = parseCategorySequence(draft.sort_order);
    if (!hasAtLeastOneName(nameEn, nameZh)) {
      setError(translate("menu.needNames"));
      return;
    }
    if (sortOrder === null) {
      setError(translate("menu.needSequence"));
      return;
    }
    setError("");
    const current = draftFromCategory(category);
    if (nameEn === current.name_en && nameZh === current.name_zh && String(sortOrder) === current.sort_order) {
      return;
    }
    try {
      await onSave(category.id, { name_en: nameEn, name_zh: nameZh, sort_order: sortOrder });
      setNotice({ tone: "success", message: translate("toast.savedSuccessfully") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  }

  async function saveNew() {
    if (createBlockedMessage) {
      setError(createBlockedMessage);
      return;
    }
    const nameEn = newRow.name_en.trim();
    const nameZh = newRow.name_zh.trim();
    if (!hasAtLeastOneName(nameEn, nameZh)) {
      setError(translate("menu.needNames"));
      return;
    }
    const sortOrder = newRow.sort_order.trim() ? parseCategorySequence(newRow.sort_order) : undefined;
    if (newRow.sort_order.trim() && sortOrder === null) {
      setError(translate("menu.needSequence"));
      return;
    }
    setError("");
    try {
      await onCreate({
        name_en: nameEn,
        name_zh: nameZh,
        ...(sortOrder === undefined || sortOrder === null ? {} : { sort_order: sortOrder }),
      });
      setAdding(false);
      setNewRow({ name_en: "", name_zh: "", sort_order: "" });
      setNotice({ tone: "success", message: translate("toast.savedSuccessfully") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  }

  async function moveCategory(categoryId: string, direction: -1 | 1) {
    const index = orderedCategories.findIndex((category) => category.id === categoryId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= orderedCategories.length) return;
    const ids = orderedCategories.map((category) => category.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(nextIndex, 0, moved);
    setError("");
    try {
      await onReorder(ids);
      setNotice({ tone: "success", message: translate("toast.savedSuccessfully") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  }

  const inputClass = FIELD_CLASS.replace("mt-1 ", "");

  return (
    <BaseModal
      open={open}
      title={translate("menu.categoriesManage")}
      subtitle={translate("menu.categoriesHint")}
      size="lg"
      onClose={onClose}
    >
      <div className="flex justify-end">
        <ButtonPrimary
          type="button"
          disabled={Boolean(createBlockedMessage)}
          onClick={() => {
            if (createBlockedMessage) {
              setError(createBlockedMessage);
              return;
            }
            setAdding(true);
            setNewRow({ name_en: "", name_zh: "", sort_order: "" });
          }}
        >
          + {translate("menu.new")}
        </ButtonPrimary>
      </div>
      <div className="category-sequence-head" aria-hidden="true">
        <span>{translate("menu.sequence")}</span>
        <span>{translate("menu.chineseName")}</span>
        <span>{translate("menu.englishName")}</span>
        <span />
      </div>
      <div className="category-edit-list">
        {orderedCategories.map((category, index) => {
          const draft = drafts[category.id] ?? draftFromCategory(category);
          return (
            <div key={category.id} className="category-sequence-row">
              <input
                className={`${inputClass} category-sequence-input`}
                value={draft.sort_order}
                inputMode="numeric"
                aria-label={translate("menu.sequence")}
                placeholder={translate("menu.sequence")}
                onChange={(event) =>
                  setDrafts((current) => ({
                    ...current,
                    [category.id]: { ...draft, sort_order: event.target.value },
                  }))
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void saveExisting(category);
                  }
                }}
                onBlur={() => void saveExisting(category)}
              />
              <input
                className={inputClass}
                value={draft.name_zh}
                aria-label={translate("menu.chineseName")}
                placeholder={translate("menu.chineseName")}
                onChange={(event) =>
                  setDrafts((current) => ({
                    ...current,
                    [category.id]: { ...draft, name_zh: event.target.value },
                  }))
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void saveExisting(category);
                  }
                }}
                onBlur={() => void saveExisting(category)}
              />
              <input
                className={inputClass}
                value={draft.name_en}
                aria-label={translate("menu.englishName")}
                placeholder={translate("menu.englishName")}
                onChange={(event) =>
                  setDrafts((current) => ({
                    ...current,
                    [category.id]: { ...draft, name_en: event.target.value },
                  }))
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void saveExisting(category);
                  }
                }}
                onBlur={() => void saveExisting(category)}
              />
              <div className="category-sequence-actions">
                <button
                  className="icon-btn"
                  type="button"
                  aria-label={translate("menu.moveCategoryUp")}
                  disabled={index === 0}
                  onClick={() => void moveCategory(category.id, -1)}
                >
                  ↑
                </button>
                <button
                  className="icon-btn"
                  type="button"
                  aria-label={translate("menu.moveCategoryDown")}
                  disabled={index === orderedCategories.length - 1}
                  onClick={() => void moveCategory(category.id, 1)}
                >
                  ↓
                </button>
                <button
                  className="icon-btn danger"
                  type="button"
                  aria-label={translate("menu.delete")}
                  onClick={() => onDelete(category)}
                >
                  ×
                </button>
              </div>
            </div>
          );
        })}
        {adding ? (
          <div className="category-sequence-row is-new">
            <input
              className={`${inputClass} category-sequence-input`}
              value={newRow.sort_order}
              inputMode="numeric"
              aria-label={translate("menu.sequence")}
              placeholder={translate("menu.sequence")}
              onChange={(event) => setNewRow((current) => ({ ...current, sort_order: event.target.value }))}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void saveNew();
                }
              }}
            />
            <input
              ref={newEnglishRef}
              className={inputClass}
              value={newRow.name_zh}
              aria-label={translate("menu.chineseName")}
              placeholder={translate("menu.chineseName")}
              onChange={(event) => setNewRow((current) => ({ ...current, name_zh: event.target.value }))}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void saveNew();
                }
              }}
            />
            <input
              className={inputClass}
              value={newRow.name_en}
              aria-label={translate("menu.englishName")}
              placeholder={translate("menu.englishName")}
              onChange={(event) => setNewRow((current) => ({ ...current, name_en: event.target.value }))}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void saveNew();
                }
              }}
            />
            <button className="icon-btn save-icon" type="button" aria-label={translate("menu.save")} onClick={() => void saveNew()}>
              ✓
            </button>
          </div>
        ) : null}
      </div>
      {error || createBlockedMessage ? <p className="form-error">{error || createBlockedMessage}</p> : null}
    </BaseModal>
  );
}
