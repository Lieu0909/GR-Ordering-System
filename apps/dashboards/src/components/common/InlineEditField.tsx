"use client";

import { useEffect, useRef, useState } from "react";
import { resolveInlineEditAction, shouldCommitInlineEdit } from "@/utils/inlineEdit";

type Props = {
  value: string;
  displayValue?: string;
  suffix?: string;
  ariaLabel: string;
  inputMode?: "text" | "decimal";
  onSave: (next: string) => Promise<void> | void;
};

export function InlineEditField({ value, displayValue, suffix, ariaLabel, inputMode = "text", onSave }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const skipBlur = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [editing, value]);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  async function finish(action: "enter" | "blur" | "escape") {
    if (resolveInlineEditAction(action) === "cancel") {
      skipBlur.current = true;
      setDraft(value);
      setEditing(false);
      return;
    }
    const next = draft.trim();
    if (!shouldCommitInlineEdit(next, value)) {
      setEditing(false);
      return;
    }
    try {
      await onSave(next);
      setEditing(false);
    } catch {
      setEditing(true);
    }
  }

  if (!editing) {
    return (
      <button className="inline-edit-display" type="button" aria-label={ariaLabel} onClick={() => setEditing(true)}>
        {displayValue ?? value}
      </button>
    );
  }

  return (
    <span className="inline-edit-with-suffix">
      <input
        ref={inputRef}
        className="inline-edit-input"
        value={draft}
        inputMode={inputMode}
        aria-label={ariaLabel}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            void finish("enter");
          }
          if (event.key === "Escape") {
            event.preventDefault();
            void finish("escape");
          }
        }}
        onBlur={() => {
          if (skipBlur.current) {
            skipBlur.current = false;
            return;
          }
          void finish("blur");
        }}
      />
      {suffix ? <span className="inline-edit-suffix">{suffix}</span> : null}
    </span>
  );
}
