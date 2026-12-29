import { httpError } from "./http.js";

export const WEIGHT_UNITS = Object.freeze(["kg", "只"]);

export function roundWeightKg(value) {
  return Math.round((Number(value) + Number.EPSILON) * 1000) / 1000;
}

export function parseWeightKg(value, label = "weight_kg") {
  if (value === undefined || value === null || value === "") {
    throw httpError(400, `${label} is required`);
  }
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw httpError(400, `${label} must be a number greater than 0`);
  }
  return roundWeightKg(amount);
}

export function parseWeightUnit(value, fallback = "kg") {
  if (value === undefined || value === null || value === "") return fallback;
  const unit = String(value).trim();
  if (!WEIGHT_UNITS.includes(unit)) {
    throw httpError(400, "weight_unit must be kg or 只");
  }
  return unit;
}

export function formatWeightKg(value) {
  if (value === null || value === undefined || value === "") return "";
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return "";
  return `${roundWeightKg(amount)}kg`;
}

function formatPieceZh(value) {
  const amount = roundWeightKg(value);
  if (amount === 0.5) return "半只";
  if (amount === 1) return "一只";
  if (amount === 1.5) return "一只半";
  if (amount === 2) return "两只";
  return `${amount}只`;
}

function formatPieceEn(value) {
  const amount = roundWeightKg(value);
  if (amount === 0.5) return "Half";
  if (amount === 1) return "1 pc";
  return `${amount} pcs`;
}

export function formatWeightValue(value, unit = "kg", locale = "en") {
  if (value === null || value === undefined || value === "") return "";
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return "";
  if (unit === "只") {
    return locale === "zh" ? formatPieceZh(amount) : formatPieceEn(amount);
  }
  return formatWeightKg(amount);
}

const SIZE_SUFFIX_RE =
  /[(（]\s*(?:[0-9]+(?:\.[0-9]+)?\s*kg|半只|一只半|一只|两只|[0-9]+(?:\.[0-9]+)?\s*只|Half|[0-9]+(?:\.[0-9]+)?\s*pcs?)\s*[)）]\s*$/i;

export function stripWeightSuffix(name, weightKg, unit = "kg") {
  const text = String(name ?? "").trim();
  if (!text || !formatWeightValue(weightKg, unit, "en")) return text;
  return text.replace(SIZE_SUFFIX_RE, "").trim();
}
