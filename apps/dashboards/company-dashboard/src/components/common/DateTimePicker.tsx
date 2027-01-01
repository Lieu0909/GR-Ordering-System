"use client";

import { CalendarClock, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ButtonPrimary } from "@/components/buttons/ButtonPrimary";
import { ButtonSecondary } from "@/components/buttons/ButtonSecondary";
import { useApp } from "@/context/AppContext";
import { useBackdropClose } from "@/hooks/useBackdropClose";
import {
  calendarMonthCells,
  composeDateTimeLocalValue,
  formatDateTimePickerDisplay,
  hour12ToHour24,
  hour24ToHour12,
  newYearEveDateTimeLocal,
  nowDateTimeLocal,
  parseDateTimeLocalValue,
  type Meridiem,
} from "@/utils/date";

type Props = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  id?: string;
  disabled?: boolean;
  shortcut?: "today" | "newYearEve";
};

const HOURS_12 = Array.from({ length: 12 }, (_, index) => String(index + 1));
const MINUTES = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, "0"));
const PERIODS: Meridiem[] = ["AM", "PM"];

export function DateTimePicker({ value, onChange, label, id, disabled, shortcut = "today" }: Props) {
  const { locale, translate } = useApp();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const parsed = parseDateTimeLocalValue(value);
  const now = parseDateTimeLocalValue(nowDateTimeLocal())!;
  const [viewYear, setViewYear] = useState(parsed?.year ?? now.year);
  const [viewMonth, setViewMonth] = useState(parsed?.month ?? now.month);
  const [draftDay, setDraftDay] = useState(parsed?.day ?? now.day);
  const [draftHour, setDraftHour] = useState(parsed?.hour ?? now.hour);
  const [draftMinute, setDraftMinute] = useState(parsed?.minute ?? now.minute);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 320 });
  const backdropClose = useBackdropClose(() => setOpen(false));

  const weekStartsOn = locale === "zh" ? 1 : 0;
  const cells = useMemo(() => calendarMonthCells(viewYear, viewMonth, weekStartsOn), [viewYear, viewMonth, weekStartsOn]);
  const weekdays = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", { weekday: "short" });
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(2026, 10, 1 + ((index + weekStartsOn) % 7));
      return formatter.format(date);
    });
  }, [locale, weekStartsOn]);

  const display = formatDateTimePickerDisplay(value, locale);
  const draftHour12 = hour24ToHour12(draftHour);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)");
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const next = parseDateTimeLocalValue(value) ?? parseDateTimeLocalValue(nowDateTimeLocal())!;
    setViewYear(next.year);
    setViewMonth(next.month);
    setDraftDay(next.day);
    setDraftHour(next.hour);
    setDraftMinute(next.minute);
  }, [open, value]);

  useLayoutEffect(() => {
    if (!open || mobile || !triggerRef.current) return;
    function place() {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.min(380, window.innerWidth - 16);
      const left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8));
      const estimatedHeight = 430;
      const below = rect.bottom + 8;
      const top = below + estimatedHeight > window.innerHeight - 8 ? Math.max(8, rect.top - estimatedHeight - 8) : below;
      setCoords({ top, left, width });
    }
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, mobile]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    function onPointer(event: MouseEvent) {
      const target = event.target as Node;
      if (!popoverRef.current?.contains(target) && !triggerRef.current?.contains(target)) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  function commit(day = draftDay, hour = draftHour, minute = draftMinute) {
    onChange(composeDateTimeLocalValue(viewYear, viewMonth, day, hour, minute));
  }

  function shiftMonth(delta: number) {
    const next = new Date(viewYear, viewMonth - 1 + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth() + 1);
  }

  function chooseDay(day: number) {
    setDraftDay(day);
    commit(day, draftHour, draftMinute);
  }

  const popover =
    open && typeof document !== "undefined"
      ? createPortal(
          <div className={`datetime-popover-layer ${mobile ? "is-mobile" : ""}`}>
            <button className="datetime-popover-backdrop" type="button" aria-label={translate("modal.close")} {...backdropClose} />
            <div
              ref={popoverRef}
              className={`datetime-popover ${mobile ? "is-sheet" : ""}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby={inputId}
              style={mobile ? undefined : { top: coords.top, left: coords.left, width: coords.width }}
            >
              <div className="datetime-popover-head">
                <button type="button" className="datetime-nav-btn" onClick={() => shiftMonth(-1)} aria-label={translate("datetime.prevMonth")}>
                  <ChevronLeft size={18} />
                </button>
                <strong>
                  {new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", { month: "long", year: "numeric" }).format(
                    new Date(viewYear, viewMonth - 1, 1),
                  )}
                </strong>
                <button type="button" className="datetime-nav-btn" onClick={() => shiftMonth(1)} aria-label={translate("datetime.nextMonth")}>
                  <ChevronRight size={18} />
                </button>
              </div>
              <div className="datetime-weekdays">
                {weekdays.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>
              <div className="datetime-days">
                {cells.map((day, index) =>
                  day ? (
                    <button
                      key={`${viewYear}-${viewMonth}-${day}`}
                      type="button"
                      className={`datetime-day ${day === draftDay ? "is-selected" : ""}`}
                      onClick={() => chooseDay(day)}
                    >
                      {day}
                    </button>
                  ) : (
                    <span key={`empty-${index}`} />
                  ),
                )}
              </div>
              <div className="datetime-time">
                <label>
                  {translate("datetime.hour")}
                  <select
                    value={draftHour12.hour12}
                    onChange={(event) => {
                      const nextHour = hour12ToHour24(event.target.value, draftHour12.period);
                      setDraftHour(nextHour);
                      commit(draftDay, nextHour, draftMinute);
                    }}
                  >
                    {HOURS_12.map((hour) => (
                      <option key={hour} value={hour}>
                        {hour}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {translate("datetime.minute")}
                  <select
                    value={draftMinute}
                    onChange={(event) => {
                      setDraftMinute(event.target.value);
                      commit(draftDay, draftHour, event.target.value);
                    }}
                  >
                    {MINUTES.map((minute) => (
                      <option key={minute} value={minute}>
                        {minute}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {translate("datetime.period")}
                  <select
                    value={draftHour12.period}
                    onChange={(event) => {
                      const nextHour = hour12ToHour24(draftHour12.hour12, event.target.value as Meridiem);
                      setDraftHour(nextHour);
                      commit(draftDay, nextHour, draftMinute);
                    }}
                  >
                    {PERIODS.map((period) => (
                      <option key={period} value={period}>
                        {translate(`datetime.${period.toLowerCase()}`)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="datetime-popover-actions">
                <ButtonSecondary
                  type="button"
                  className="datetime-shortcut-btn"
                  onClick={() => {
                    const stamp = shortcut === "newYearEve" ? newYearEveDateTimeLocal() : nowDateTimeLocal();
                    onChange(stamp);
                    setOpen(false);
                  }}
                >
                  {translate(shortcut === "newYearEve" ? "datetime.newYearEve" : "datetime.today")}
                </ButtonSecondary>
                <ButtonSecondary
                  type="button"
                  onClick={() => {
                    onChange("");
                    setOpen(false);
                  }}
                >
                  {translate("datetime.clear")}
                </ButtonSecondary>
                <ButtonPrimary
                  type="button"
                  onClick={() => {
                    commit();
                    setOpen(false);
                  }}
                >
                  {translate("datetime.done")}
                </ButtonPrimary>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  const field = (
    <span className="datetime-picker">
      <button
        ref={triggerRef}
        id={inputId}
        className="datetime-picker-input datetime-picker-trigger"
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span className={display ? "" : "datetime-picker-placeholder"}>
          {display || translate("datetime.placeholder")}
        </span>
        <CalendarClock size={18} strokeWidth={1.8} aria-hidden="true" />
      </button>
      {popover}
    </span>
  );

  if (!label) return field;

  return (
    <div className="datetime-picker-field">
      <label htmlFor={inputId}>{label}</label>
      {field}
    </div>
  );
}
