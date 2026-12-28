"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { useApp } from "@/context/AppContext";
import { sortByAlphabetOrPinyin } from "@/lib/sort";
import type { MenuCategory } from "@/types";
import { localizedName } from "@/utils/i18n";
import { chineseName, englishName } from "@/utils/menu";

type DraftRow = {
  name_en: string;
  name_zh: string;
};

type Props = {
  open: boolean;
  categories: MenuCategory[];
  onClose: () => void;
  onSave: (id: string, draft: DraftRow) => Promise<void>;
  onCreate: (draft: DraftRow) => Promise<void>;
  onDelete: (category: MenuCategory) => void;
};

function rowFromCategory(category: MenuCategory): DraftRow {
  return {
    name_en: englishName(category),
    name_zh: chineseName(category),
  };
}

export function CategoriesModal({
  open,
  categories,
  onClose,
  onSave,
  onCreate,
  onDelete,
}: Props) {
  const { locale, translate, setNotice } = useApp();
  const newEnglishRef = useRef<HTMLInputElement>(null);
  const [drafts, setDrafts] = useState<Record<string, DraftRow>>({});
  const [adding, setAdding] = useState(false);
  const [newRow, setNewRow] = useState<DraftRow>({ name_en: "", name_zh: "" });

  const sortedCategories = useMemo(
    () => sortByAlphabetOrPinyin(categories, (category) => localizedName(locale, category), { locale }),
    [categories, locale],
  );

  useEffect(() => {
    if (!open) return;
    const next: Record<string, DraftRow> = {};
    for (const category of categories) next[category.id] = rowFromCategory(category);
    setDrafts(next);
    setAdding(false);
    setNewRow({ name_en: "", name_zh: "" });
  }, [open, categories]);

  useEffect(() => {
    if (adding) newEnglishRef.current?.focus();
  }, [adding]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function saveExisting(category: MenuCategory) {
    const draft = drafts[category.id];
    if (!draft) return;
    const nameEn = draft.name_en.trim();
    const nameZh = draft.name_zh.trim() || nameEn;
    if (!nameEn && !nameZh) return;
    const current = rowFromCategory(category);
    if (nameEn === current.name_en && nameZh === current.name_zh) return;
    await onSave(category.id, { name_en: nameEn || nameZh, name_zh: nameZh });
    setNotice({ tone: "success", message: translate("toast.savedSuccessfully") });
  }

  async function saveNew() {
    const nameEn = newRow.name_en.trim();
    const nameZh = newRow.name_zh.trim() || nameEn;
    if (!nameEn && !nameZh) return;
    await onCreate({ name_en: nameEn || nameZh, name_zh: nameZh });
    setAdding(false);
    setNewRow({ name_en: "", name_zh: "" });
    setNotice({ tone: "success", message: translate("toast.savedSuccessfully") });
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-card categories-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="categories-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="categories-modal-head">
          <h2 id="categories-modal-title">{translate("menu.categoriesManage")}</h2>
          <ButtonPrimary
            type="button"
            onClick={() => {
              setAdding(true);
              setNewRow({ name_en: "", name_zh: "" });
            }}
          >
            + {translate("menu.new")}
          </ButtonPrimary>
        </div>
        <div className="category-edit-list">
          {sortedCategories.map((category) => {
            const draft = drafts[category.id] ?? rowFromCategory(category);
            return (
              <div key={category.id} className="category-edit-row">
                <input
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
                />
                <input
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
                />
                <button
                  className="icon-btn danger"
                  type="button"
                  aria-label={translate("menu.delete")}
                  onClick={() => onDelete(category)}
                >
                  ×
                </button>
              </div>
            );
          })}
          {adding ? (
            <div className="category-edit-row is-new">
              <input
                ref={newEnglishRef}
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
        <div className="modal-actions">
          <ButtonSecondary type="button" onClick={onClose}>
            {translate("modal.cancel")}
          </ButtonSecondary>
        </div>
      </div>
    </div>
  );
}
