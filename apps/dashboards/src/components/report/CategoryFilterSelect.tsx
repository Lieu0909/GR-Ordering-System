"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import type { MenuCategory } from "@/types";
import { getDisplayName } from "@/utils/menu";

type Props = {
  categories: MenuCategory[];
  value: string;
  onChange: (value: string) => void;
};

export function CategoryFilterSelect({ categories, value, onChange }: Props) {
  const { locale, translate } = useApp();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = categories.find((category) => category.id === value);
  const label = selected ? getDisplayName(selected, locale) : translate("report.allCategories");

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="category-filter" ref={rootRef}>
      <button
        className="category-filter-btn"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={translate("report.category")}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{label}</span>
        <span aria-hidden="true">▾</span>
      </button>
      {open ? (
        <ul className="category-filter-menu" role="listbox">
          <li>
            <button
              type="button"
              role="option"
              aria-selected={!value}
              className={!value ? "is-active" : ""}
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
            >
              {translate("report.allCategories")}
            </button>
          </li>
          {categories.map((category) => (
            <li key={category.id}>
              <button
                type="button"
                role="option"
                aria-selected={value === category.id}
                className={value === category.id ? "is-active" : ""}
                onClick={() => {
                  onChange(category.id);
                  setOpen(false);
                }}
              >
                {getDisplayName(category, locale)}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
