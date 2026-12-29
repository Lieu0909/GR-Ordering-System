import { SHOP_TIMEZONE } from "@/constants";

const LOCAL_DATE_TIME_RE =
  /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/;

export type PickupFields = {
  pickup_at?: string | null;
  pickup_date?: string | null;
  pickup_time?: string | null;
};

function shopParts(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: SHOP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const parts = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: parts.hour,
    minute: parts.minute,
  };
}

export function todayIso(date = new Date()): string {
  const parts = shopParts(date);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

export function compactDate(isoDate: string): string {
  return isoDate.replaceAll("-", "");
}

export function nowTime(date = new Date()): string {
  const parts = shopParts(date);
  return `${parts.hour}:${parts.minute}`;
}

export function nowDateTimeLocal(date = new Date()): string {
  return `${todayIso(date)}T${nowTime(date)}`;
}

export const NEW_YEAR_EVE_DATE = "2027-02-05";

export function newYearEveDateTimeLocal(date = new Date()): string {
  return `${NEW_YEAR_EVE_DATE}T${nowTime(date)}`;
}

export function localDateFromDateTimeInput(value: string): string {
  return value.trim().slice(0, 10);
}

export function formatDisplayDate(isoDate: string): string {
  return isoDate;
}

export function formatDisplayTime(time: string): string {
  return time.slice(0, 5);
}

export function parseDateTimeLocalValue(value: string): {
  year: number;
  month: number;
  day: number;
  hour: string;
  minute: string;
} | null {
  const match = LOCAL_DATE_TIME_RE.exec(value.trim());
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: match[4],
    minute: match[5],
  };
}

export function composeDateTimeLocalValue(
  year: number,
  month: number,
  day: number,
  hour: string,
  minute: string,
): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`;
}

export type Meridiem = "AM" | "PM";

export function hour24ToHour12(hour24: string): { hour12: string; period: Meridiem } {
  const hour = Number(hour24);
  return {
    hour12: String(hour % 12 === 0 ? 12 : hour % 12),
    period: hour >= 12 ? "PM" : "AM",
  };
}

export function hour12ToHour24(hour12: string, period: Meridiem): string {
  const hour = Number(hour12) % 12;
  return String(period === "PM" ? hour + 12 : hour).padStart(2, "0");
}

export function formatDateTimePickerDisplay(value: string, locale: string): string {
  const parsed = parseDateTimeLocalValue(value);
  if (!parsed) return "";
  const date = new Date(parsed.year, parsed.month - 1, parsed.day, Number(parsed.hour), Number(parsed.minute));
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function calendarMonthCells(year: number, month: number, weekStartsOn: 0 | 1 = 0): Array<number | null> {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const offset = (firstDay - weekStartsOn + 7) % 7;
  const days = new Date(year, month, 0).getDate();
  const cells: Array<number | null> = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= days; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function parseInstant(value: string): Date | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Convert a DateTimePicker shop-local value (`YYYY-MM-DDTHH:mm`) to a UTC ISO-8601 string ending in `Z`. */
export function localDateTimeInputToUtcIso(value: string): string {
  const parsed = parseDateTimeLocalValue(value);
  if (!parsed) {
    throw new Error("Invalid local datetime");
  }
  const utc = new Date(
    `${parsed.year}-${String(parsed.month).padStart(2, "0")}-${String(parsed.day).padStart(2, "0")}T${parsed.hour}:${parsed.minute}:00+08:00`,
  );
  if (Number.isNaN(utc.getTime())) {
    throw new Error("Invalid local datetime");
  }
  return utc.toISOString();
}

/** Convert a stored UTC ISO timestamp back to a DateTimePicker local value. */
export function utcIsoToLocalDateTimeInput(iso: string): string {
  const parsed = parseInstant(iso);
  if (!parsed) return "";
  return nowDateTimeLocal(parsed);
}

export function formatUtcToLocalDate(iso: string): string {
  const parsed = parseInstant(iso);
  return parsed ? todayIso(parsed) : "";
}

export function formatUtcToLocalTime(iso: string): string {
  const parsed = parseInstant(iso);
  return parsed ? nowTime(parsed) : "";
}

export function formatUtcToLocalDateTime(iso: string): string {
  const date = formatUtcToLocalDate(iso);
  const time = formatUtcToLocalTime(iso);
  return date && time ? `${date} ${time}` : "";
}

export function localDateAndTimeToUtcIso(date: string, time: string): string {
  const normalizedTime = time.trim().slice(0, 8);
  const withSeconds = normalizedTime.length === 5 ? `${normalizedTime}:00` : normalizedTime;
  return localDateTimeInputToUtcIso(`${date.trim()}T${withSeconds.slice(0, 8)}`);
}

export function localDateTimeBound(value: string | undefined, edge: "start" | "end"): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) return "";
  if (trimmed.includes("T") || trimmed.includes(" ")) {
    return trimmed.replace(" ", "T").slice(0, 16);
  }
  return edge === "start" ? `${trimmed}T00:00` : `${trimmed}T23:59`;
}

export function isUtcInLocalDateTimeRange(
  pickupAt: string,
  from?: string,
  to?: string,
): boolean {
  const local = utcIsoToLocalDateTimeInput(pickupAt);
  if (!local) return false;
  const fromBound = localDateTimeBound(from, "start");
  const toBound = localDateTimeBound(to, "end");
  if (fromBound && local < fromBound) return false;
  if (toBound && local > toBound) return false;
  return true;
}

export function comparePickupAt(a: string, b: string): number {
  return (parseInstant(a)?.getTime() ?? 0) - (parseInstant(b)?.getTime() ?? 0);
}

export function comparePickup(aDate: string, aTime: string, bDate: string, bTime: string): number {
  return `${aDate}T${aTime}`.localeCompare(`${bDate}T${bTime}`);
}

export function resolvePickupAt(fields: PickupFields): string {
  if (fields.pickup_at) {
    const parsed = parseInstant(fields.pickup_at);
    if (parsed) return parsed.toISOString();
  }
  if (fields.pickup_date && fields.pickup_time) {
    try {
      return localDateAndTimeToUtcIso(fields.pickup_date, String(fields.pickup_time));
    } catch {
      // Fall through to "now" when legacy values cannot be parsed.
    }
  }
  return new Date().toISOString();
}

export function migrateStoredOrder<T extends PickupFields>(
  order: T,
): Omit<T, "pickup_date" | "pickup_time"> & { pickup_at: string } {
  const pickup_at = resolvePickupAt(order);
  const next = { ...order, pickup_at } as T & { pickup_at: string; pickup_date?: string; pickup_time?: string };
  delete next.pickup_date;
  delete next.pickup_time;
  return next;
}

export function shopTodayIso(date = new Date()): string {
  return todayIso(date);
}

export function formatUtcToShopDate(iso: string): string {
  const parsed = parseInstant(iso);
  return parsed ? shopTodayIso(parsed) : "";
}

export function formatUtcToShopTime(iso: string): string {
  const parsed = parseInstant(iso);
  if (!parsed) return "";
  const parts = shopParts(parsed);
  return `${parts.hour}:${parts.minute}`;
}

export function formatUtcToShopDateTime(iso: string): string {
  const date = formatUtcToShopDate(iso);
  const time = formatUtcToShopTime(iso);
  return date && time ? `${date} ${time}` : "";
}

export function shopDateTimeLocal(date = new Date()): string {
  const parts = shopParts(date);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}T${parts.hour}:${parts.minute}`;
}

function addShopDays(isoDate: string, days: number): string {
  const utc = new Date(`${isoDate}T12:00:00+08:00`);
  utc.setUTCDate(utc.getUTCDate() + days);
  return shopTodayIso(utc);
}

export type QuickRange = "today" | "tomorrow" | "this_week" | "this_month" | "custom";

export function shopRangeForPreset(preset: Exclude<QuickRange, "custom">, now = new Date()) {
  const today = shopTodayIso(now);
  if (preset === "today") {
    return { from: `${today}T00:00`, to: `${today}T23:59` };
  }
  if (preset === "tomorrow") {
    const tomorrow = addShopDays(today, 1);
    return { from: `${tomorrow}T00:00`, to: `${tomorrow}T23:59` };
  }
  if (preset === "this_week") {
    const weekday = new Date(`${today}T12:00:00+08:00`).getUTCDay();
    const mondayOffset = weekday === 0 ? -6 : 1 - weekday;
    const start = addShopDays(today, mondayOffset);
    const end = addShopDays(start, 6);
    return { from: `${start}T00:00`, to: `${end}T23:59` };
  }
  const parts = shopParts(now);
  const start = `${parts.year}-${String(parts.month).padStart(2, "0")}-01`;
  const lastDay = new Date(Date.UTC(parts.year, parts.month, 0)).getUTCDate();
  const end = `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  return { from: `${start}T00:00`, to: `${end}T23:59` };
}

export function detectQuickRange(from: string, to: string, now = new Date()): QuickRange {
  for (const preset of ["today", "tomorrow", "this_week", "this_month"] as const) {
    const range = shopRangeForPreset(preset, now);
    if (range.from === from && range.to === to) return preset;
  }
  return "custom";
}
