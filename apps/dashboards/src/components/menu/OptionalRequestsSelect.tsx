"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "@/context/AppContext";
import { sortByAlphabetOrPinyin } from "@/lib/sort";
import type { MenuOption } from "@/types";
import { getDisplayName } from "@/utils/menu";

type Props = {
  options: MenuOption[];
  value: string[];
  onChange: (next: string[]) => void;
  compact?: boolean;
};

export function OptionalRequestsSelect({ options, value, onChange, compact = false }: Props) {
  const { locale, translate } = useApp();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const [menuStyle, setMenuStyle] = useState({ top: 0, left: 0, width: 220 });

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
  const visibleSelected = compact ? selected.slice(0, 2) : selected;
  const hiddenCount = selected.length - visibleSelected.length;

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false);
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

  useLayoutEffect(() => {
    if (!open || !buttonRef.current) return;
    function place() {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.max(rect.width, compact ? 220 : rect.width);
      const left = Math.min(rect.left, window.innerWidth - width - 8);
      const below = rect.bottom + 6;
      const estimatedHeight = 220;
      const top =
        below + estimatedHeight > window.innerHeight - 8 ? Math.max(8, rect.top - estimatedHeight - 6) : below;
      setMenuStyle({ top, left: Math.max(8, left), width });
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, compact]);

  function toggle(id: string) {
    onChange(value.includes(id) ? value.filter((entry) => entry !== id) : [...value, id]);
  }

  return (
    <div className="relative" ref={rootRef}>
      {compact ? null : (
        <span className="mb-1 block text-sm text-neutral-700 dark:text-neutral-300">
          {translate("menu.optionalRequests")}
        </span>
      )}
      {open && typeof document !== "undefined"
        ? createPortal(
            <ul
              ref={menuRef}
              className="fixed z-50 max-h-52 overflow-y-auto rounded-lg border border-neutral-200 bg-white py-1 shadow-xl dark:border-neutral-800 dark:bg-black"
              style={{ top: menuStyle.top, left: menuStyle.left, width: menuStyle.width }}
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
            </ul>,
            document.body,
          )
        : null}
      <button
        ref={buttonRef}
        type="button"
        className={`flex w-full items-center justify-between gap-2 rounded-lg border border-neutral-300 bg-white text-left text-sm text-neutral-800 transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F37021] focus-visible:ring-offset-2 dark:border-neutral-700 dark:bg-black dark:text-neutral-100 dark:hover:bg-neutral-900 ${
          compact ? "min-h-10 min-w-[160px] px-2 py-1.5" : "min-h-10 px-3 py-2"
        }`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={translate("menu.optionalRequests")}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="flex min-w-0 flex-1 flex-wrap gap-1.5">
          {selected.length === 0 ? (
            <span className="text-neutral-500 dark:text-neutral-400">{translate("menu.optionalRequestsPlaceholder")}</span>
          ) : (
            <>
              {visibleSelected.map((option) => (
                <span
                  key={option.id}
                  className="rounded-full bg-[#FFF4EC] px-2 py-0.5 text-xs font-medium text-[#C25110] dark:bg-[#2A1A10] dark:text-[#F37021]"
                >
                  {getDisplayName(option, locale)}
                </span>
              ))}
              {hiddenCount > 0 ? (
                <span className="rounded-full bg-[#FFF4EC] px-2 py-0.5 text-xs font-medium text-[#C25110] dark:bg-[#2A1A10] dark:text-[#F37021]">
                  +{hiddenCount}
                </span>
              ) : null}
            </>
          )}
        </span>
        <span aria-hidden="true" className="text-neutral-400">
          ▾
        </span>
      </button>
    </div>
  );
}
