import { httpError } from "./http.js";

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

export function formatWeightKg(value) {
  if (value === null || value === undefined || value === "") return "";
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return "";
  return `${roundWeightKg(amount)}kg`;
}

export function stripWeightSuffix(name, weightKg) {
  const text = String(name ?? "");
  const weight = formatWeightKg(weightKg);
  if (!text || !weight) return text;
  const escaped = weight.replace(".", "\\.");
  return text.replace(new RegExp(`[\\(（]\\s*${escaped}\\s*[\\)）]\\s*$`, "i"), "").trim();
}
