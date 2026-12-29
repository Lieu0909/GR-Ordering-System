"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { BaseModal } from "@/components/modals/BaseModal";
import { useApp } from "@/context/AppContext";
import { sortByAlphabetOrPinyin } from "@/lib/sort";
import { FIELD_CLASS } from "@/styles/formStyles";
import { chineseName, englishName, getDisplayName, hasAtLeastOneName } from "@/utils/menu";

export type NamedListRow = {
  id: string;
  name: string;
  name_en?: string;
  name_zh: string;
};

export type NamedListDraft = {
  name_en: string;
  name_zh: string;
};

type Props = {
  open: boolean;
  title: string;
  subtitle?: string;
  rows: NamedListRow[];
  onClose: () => void;
  onSave: (id: string, draft: NamedListDraft) => Promise<void>;
  onCreate: (draft: NamedListDraft) => Promise<void>;
  onDelete: (row: NamedListRow) => void;
  createBlockedMessage?: string;
};

function rowFromItem(row: NamedListRow): NamedListDraft {
  return {
    name_en: englishName(row),
    name_zh: chineseName(row),
  };
}

export function NamedListModal({
  open,
  title,
  subtitle,
  rows,
  onClose,
  onSave,
  onCreate,
  onDelete,
  createBlockedMessage,
}: Props) {
  const { locale, translate, setNotice } = useApp();
  const newEnglishRef = useRef<HTMLInputElement>(null);
  const [drafts, setDrafts] = useState<Record<string, NamedListDraft>>({});
  const [adding, setAdding] = useState(false);
  const [newRow, setNewRow] = useState<NamedListDraft>({ name_en: "", name_zh: "" });
  const [error, setError] = useState("");

  const sortedRows = useMemo(
    () => sortByAlphabetOrPinyin(rows, (row) => getDisplayName(row, locale), { locale }),
    [rows, locale],
  );

  useEffect(() => {
    if (!open) return;
    const next: Record<string, NamedListDraft> = {};
    for (const row of rows) next[row.id] = rowFromItem(row);
    setDrafts(next);
    setAdding(false);
    setNewRow({ name_en: "", name_zh: "" });
    setError("");
  }, [open, rows]);

  useEffect(() => {
    if (adding) newEnglishRef.current?.focus();
  }, [adding]);

  async function saveExisting(row: NamedListRow) {
    const draft = drafts[row.id];
    if (!draft) return;
    const nameEn = draft.name_en.trim();
    const nameZh = draft.name_zh.trim();
    if (!hasAtLeastOneName(nameEn, nameZh)) {
      setError(translate("menu.needNames"));
      return;
    }
    setError("");
    const current = rowFromItem(row);
    if (nameEn === current.name_en && nameZh === current.name_zh) return;
    try {
      await onSave(row.id, { name_en: nameEn, name_zh: nameZh });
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
    setError("");
    try {
      await onCreate({ name_en: nameEn, name_zh: nameZh });
      setAdding(false);
      setNewRow({ name_en: "", name_zh: "" });
      setNotice({ tone: "success", message: translate("toast.savedSuccessfully") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  }

  const inputClass = FIELD_CLASS.replace("mt-1 ", "");

  return (
    <BaseModal open={open} title={title} subtitle={subtitle} size="lg" onClose={onClose}>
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
            setNewRow({ name_en: "", name_zh: "" });
          }}
        >
          + {translate("menu.new")}
        </ButtonPrimary>
      </div>
      <div className="grid gap-2">
        {sortedRows.map((row) => {
          const draft = drafts[row.id] ?? rowFromItem(row);
          return (
            <div key={row.id} className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
              <input
                className={inputClass}
                value={draft.name_zh}
                aria-label={translate("menu.chineseName")}
                placeholder={translate("menu.chineseName")}
                onChange={(event) =>
                  setDrafts((current) => ({
                    ...current,
                    [row.id]: { ...draft, name_zh: event.target.value },
                  }))
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void saveExisting(row);
                  }
                }}
              />
              <input
                className={inputClass}
                value={draft.name_en}
                aria-label={translate("menu.englishName")}
                placeholder={translate("menu.englishName")}
                onChange={(event) =>
                  setDrafts((current) => ({
                    ...current,
                    [row.id]: { ...draft, name_en: event.target.value },
                  }))
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void saveExisting(row);
                  }
                }}
              />
              <button
                className="icon-btn danger"
                type="button"
                aria-label={translate("menu.delete")}
                onClick={() => onDelete(row)}
              >
                ×
              </button>
            </div>
          );
        })}
        {adding ? (
          <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-2 pt-1">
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
