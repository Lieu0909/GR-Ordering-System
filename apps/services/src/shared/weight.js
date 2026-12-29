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

export function parseWeightOptions(value, { required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) throw httpError(400, "Add at least one weight option");
    return [];
  }
  if (!Array.isArray(value)) {
    throw httpError(400, "weight_options must be an array");
  }
  const seen = new Set();
  const options = value.map((entry, index) => {
    const weightKg = parseWeightKg(entry?.weight_kg, "weight_kg");
    const price = Number(entry?.price);
    if (!Number.isFinite(price) || price < 0) {
      throw httpError(400, "weight option price must be a number greater than or equal to 0");
    }
    if (seen.has(weightKg)) {
      throw httpError(400, `Duplicate weight ${weightKg}kg`);
    }
    seen.add(weightKg);
    return {
      weight_kg: weightKg,
      price: Math.round((price + Number.EPSILON) * 100) / 100,
      sort_order: index,
    };
  });
  if (required && options.length === 0) {
    throw httpError(400, "Add at least one weight option");
  }
  return options;
}

export function findWeightOption(options, weightKg) {
  const target = roundWeightKg(weightKg);
  return options.find((option) => roundWeightKg(option.weight_kg) === target) ?? null;
}
