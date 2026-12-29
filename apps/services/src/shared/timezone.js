import { SHOP_TIMEZONE } from "../constants.js";
import { httpError } from "./http.js";

const LOCAL_DATE_TIME_RE =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/;

function pad(value) {
  return String(value).padStart(2, "0");
}

export function shopParts(date = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: SHOP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const parts = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour: parts.hour,
    minute: parts.minute,
    second: parts.second,
  };
}

export function shopDate(date = new Date()) {
  const parts = shopParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function shopDateTimeLocal(date = new Date()) {
  const parts = shopParts(date);
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function formatUtcInShop(iso, kind = "datetime") {
  if (!iso) return "";
  const date = iso instanceof Date ? iso : new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = shopParts(date);
  if (kind === "date") return `${parts.year}-${parts.month}-${parts.day}`;
  if (kind === "time") return `${parts.hour}:${parts.minute}`;
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
}

export function shopLocalToUtcIso(value, edge = "start") {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) return null;
  const match = LOCAL_DATE_TIME_RE.exec(trimmed);
  if (!match) {
    throw httpError(400, "Invalid date-time value");
  }
  const year = match[1];
  const month = match[2];
  const day = match[3];
  let hour = match[4];
  let minute = match[5];
  let second = match[6] ?? "00";
  if (!hour) {
    hour = edge === "end" ? "23" : "00";
    minute = edge === "end" ? "59" : "00";
    second = edge === "end" ? "59" : "00";
  }
  const utc = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}+08:00`);
  if (Number.isNaN(utc.getTime())) {
    throw httpError(400, "Invalid date-time value");
  }
  return utc.toISOString();
}

export function parsePickupAt(value) {
  const trimmed = String(value ?? "").trim();
  if (!trimmed) {
    throw httpError(400, "pickup_at is required");
  }
  if (/Z$|[+-]\d{2}:\d{2}$/.test(trimmed)) {
    const date = new Date(trimmed);
    if (Number.isNaN(date.getTime())) {
      throw httpError(400, "Invalid pickup_at");
    }
    return date.toISOString();
  }
  return shopLocalToUtcIso(trimmed, "start");
}

export function compactShopDate(iso) {
  return shopDate(new Date(iso)).replaceAll("-", "");
}

export { pad };
