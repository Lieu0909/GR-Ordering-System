import { httpError } from "./express/middleware.js";

export { httpError };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function parseId(value, label = "id") {
  const raw = String(value ?? "").trim();
  if (!UUID_PATTERN.test(raw)) {
    throw httpError(400, `Invalid ${label}`);
  }
  return raw.toLowerCase();
}

export function optionalText(value) {
  if (value === undefined || value === null) return "";
  return String(value).trim();
}

export function requiredText(value, label) {
  const text = optionalText(value);
  if (!text) {
    throw httpError(400, `${label} is required`);
  }
  return text;
}

export function parseMoney(value, label, { allowNull = false } = {}) {
  if (value === undefined || value === null || value === "") {
    if (allowNull) return null;
    throw httpError(400, `${label} is required`);
  }
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) {
    throw httpError(400, `${label} must be a number greater than or equal to 0`);
  }
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function parsePositiveInt(value, label) {
  const amount = Number.parseInt(value, 10);
  if (!Number.isInteger(amount) || amount < 1) {
    throw httpError(400, `${label} must be a positive integer`);
  }
  return amount;
}

export function parseNonNegativeInt(value, label) {
  if (typeof value === "number") {
    if (!Number.isInteger(value) || value < 0) {
      throw httpError(400, `${label} must be a non-negative integer`);
    }
    return value;
  }
  const raw = String(value ?? "").trim();
  if (!/^\d+$/.test(raw)) {
    throw httpError(400, `${label} must be a non-negative integer`);
  }
  return Number.parseInt(raw, 10);
}

export function parseBoolean(value, fallback) {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "boolean") return value;
  if (value === "true" || value === "1") return true;
  if (value === "false" || value === "0") return false;
  throw httpError(400, "Invalid boolean value");
}

export function bilingualNames(body, { requireOne = true } = {}) {
  let nameEn = optionalText(body.name_en);
  const nameZh = optionalText(body.name_zh);
  const legacy = optionalText(body.name);
  if (!nameEn && !nameZh && legacy) {
    nameEn = legacy;
  }
  if (requireOne && !nameEn && !nameZh) {
    throw httpError(400, "Enter a Chinese name or an English name");
  }
  return {
    name_en: nameEn || null,
    name_zh: nameZh || null,
    name: nameEn || nameZh || legacy || null,
  };
}

export function requestMeta(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const ipAddress = Array.isArray(forwarded)
    ? forwarded[0]
    : String(forwarded || req.ip || req.socket?.remoteAddress || "").split(",")[0].trim() || null;
  return {
    actor: req.auth?.actor || req.platformAuth?.actor || "anonymous",
    ipAddress,
    userAgent: req.get?.("user-agent") || req.headers["user-agent"] || null,
    companyId: req.auth?.companyId || null,
  };
}

export function asId(value) {
  return value === null || value === undefined ? null : String(value);
}

export function asMoney(value) {
  if (value === null || value === undefined || value === "") return null;
  return Number(value);
}

export function asIso(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
