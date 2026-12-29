const LOCAL_DATE_TIME_RE =
  /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/;

export type PickupFields = {
  pickup_at?: string | null;
  pickup_date?: string | null;
  pickup_time?: string | null;
};

export function todayIso(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function compactDate(isoDate: string): string {
  return isoDate.replaceAll("-", "");
}

export function nowTime(date = new Date()): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function nowDateTimeLocal(date = new Date()): string {
  return `${todayIso(date)}T${nowTime(date)}`;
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

export function formatDateTimePickerDisplay(value: string, locale: string): string {
  const parsed = parseDateTimeLocalValue(value);
  if (!parsed) return "";
  const date = new Date(parsed.year, parsed.month - 1, parsed.day, Number(parsed.hour), Number(parsed.minute));
  return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: locale !== "zh",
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

function parseLocalDateTime(value: string): Date | null {
  const match = LOCAL_DATE_TIME_RE.exec(value.trim());
  if (!match) return null;
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    Number(match[6] ?? "0"),
    0,
  );
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseInstant(value: string): Date | null {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Convert a DateTimePicker local value (`YYYY-MM-DDTHH:mm`) to a UTC ISO-8601 string ending in `Z`. */
export function localDateTimeInputToUtcIso(value: string): string {
  const parsed = parseLocalDateTime(value);
  if (!parsed) {
    throw new Error("Invalid local datetime");
  }
  return parsed.toISOString();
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
