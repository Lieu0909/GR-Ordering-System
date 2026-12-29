"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import { sortByAlphabetOrPinyin } from "@/lib/sort";
import type { MenuOption } from "@/types";
import { getDisplayName } from "@/utils/menu";

type Props = {
  options: MenuOption[];
  value: string[];
  onChange: (next: string[]) => void;
};

export function OptionalRequestsSelect({ options, value, onChange }: Props) {
  const { locale, translate } = useApp();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const sorted = useMemo(
    () =>
      sortByAlphabetOrPinyin(
        options.filter((option) => option.is_active),
        (option) => getDisplayName(option, locale),
        { locale },
      ),
    [options, locale],
  );

  const selected = sorted.filter((option) => value.includes(option.id));

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopImmediatePropagation();
        setOpen(false);
      }
    }
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  function toggle(id: string) {
    onChange(value.includes(id) ? value.filter((entry) => entry !== id) : [...value, id]);
  }

  return (
    <div className="relative" ref={rootRef}>
      <span className="mb-1 block text-sm text-neutral-700 dark:text-neutral-300">
        {translate("menu.optionalRequests")}
      </span>
      {open ? (
        <ul
          className="absolute right-0 bottom-full left-0 z-20 mb-1 max-h-52 overflow-y-auto rounded-lg border border-neutral-200 bg-white py-1 shadow-xl dark:border-neutral-800 dark:bg-black"
          role="listbox"
          aria-multiselectable="true"
        >
          {sorted.length === 0 ? (
            <li className="px-3 py-2 text-sm text-neutral-500">{translate("menu.optionalRequestsEmpty")}</li>
          ) : (
            sorted.map((option) => {
              const checked = value.includes(option.id);
              return (
                <li key={option.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={checked}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-neutral-800 transition-colors hover:bg-neutral-50 dark:text-neutral-100 dark:hover:bg-neutral-900"
                    onClick={() => toggle(option.id)}
                  >
                    <span
                      className={`grid h-4 w-4 place-items-center rounded border text-[10px] ${
                        checked
                          ? "border-[#F37021] bg-[#F37021] text-white"
                          : "border-neutral-300 dark:border-neutral-600"
                      }`}
                    >
                      {checked ? "✓" : ""}
                    </span>
                    {getDisplayName(option, locale)}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      ) : null}
      <button
        type="button"
        className="flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-left text-sm text-neutral-800 transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F37021] focus-visible:ring-offset-2 dark:border-neutral-700 dark:bg-black dark:text-neutral-100 dark:hover:bg-neutral-900"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="flex min-w-0 flex-1 flex-wrap gap-1.5">
          {selected.length === 0 ? (
            <span className="text-neutral-500 dark:text-neutral-400">{translate("menu.optionalRequestsPlaceholder")}</span>
          ) : (
            selected.map((option) => (
              <span
                key={option.id}
                className="rounded-full bg-[#FFF4EC] px-2 py-0.5 text-xs font-medium text-[#C25110] dark:bg-[#2A1A10] dark:text-[#F37021]"
              >
                {getDisplayName(option, locale)}
              </span>
            ))
          )}
        </span>
        <span aria-hidden="true" className="text-neutral-400">
          ▾
        </span>
      </button>
    </div>
  );
}
