"use client";

import { CalendarClock } from "lucide-react";
import { useId, useRef } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
};

export function DateTimePicker({ value, onChange, label, id, required, disabled }: Props) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);

  function openPicker() {
    const input = inputRef.current;
    if (!input || disabled) return;
    input.focus();
    try {
      input.showPicker?.();
    } catch {
      // Some browsers only allow showPicker from a direct input click.
    }
  }

  const field = (
    <span className="datetime-picker">
      <input
        ref={inputRef}
        id={inputId}
        className="datetime-picker-input"
        type="datetime-local"
        value={value}
        required={required}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
      <button
        className="datetime-picker-icon"
        type="button"
        tabIndex={-1}
        disabled={disabled}
        aria-label={label}
        onClick={openPicker}
      >
        <CalendarClock size={18} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </span>
  );

  if (!label) return field;

  return (
    <label className="datetime-picker-field" htmlFor={inputId}>
      {label}
      {field}
    </label>
  );
}
