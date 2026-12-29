export function roundWeightKg(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

export function formatWeightKg(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "";
  const rounded = roundWeightKg(value);
  return `${rounded}kg`;
}

const WEIGHT_SUFFIX_RE = /[\(（]\s*([0-9]+(?:\.[0-9]+)?)\s*kg\s*[\)）]\s*$/i;

export function stripWeightSuffix(name: string, weightKg?: number | null): string {
  const text = name.trim();
  const weight = formatWeightKg(weightKg);
  if (!text || !weight) return text;
  const match = WEIGHT_SUFFIX_RE.exec(text);
  if (!match) return text;
  if (roundWeightKg(Number(match[1])) !== roundWeightKg(Number(weightKg))) return text;
  return text.slice(0, match.index).trim();
}

export function itemNameWithWeight(name: string, weightKg?: number | null): string {
  const weight = formatWeightKg(weightKg);
  if (!weight) return name;
  const match = WEIGHT_SUFFIX_RE.exec(name.trim());
  if (match && roundWeightKg(Number(match[1])) === roundWeightKg(Number(weightKg))) {
    return name;
  }
  return `${name} (${weight})`;
}

export type WeightSummaryPart = {
  weight_kg: number;
  quantity: number;
};

export function formatWeightBreakdown(parts: WeightSummaryPart[]): string {
  const usable = parts
    .filter((part) => part.weight_kg > 0 && part.quantity > 0)
    .map((part) => ({
      weight_kg: roundWeightKg(part.weight_kg),
      quantity: part.quantity,
    }));
  if (!usable.length) return "";
  const pieces = usable.flatMap((part) => Array.from({ length: part.quantity }, () => formatWeightKg(part.weight_kg)));
  const total = roundWeightKg(usable.reduce((sum, part) => sum + part.weight_kg * part.quantity, 0));
  return `${pieces.join(" + ")} = ${formatWeightKg(total)}`;
}

export function sumWeightKg(parts: WeightSummaryPart[]): number {
  return roundWeightKg(parts.reduce((sum, part) => sum + part.weight_kg * part.quantity, 0));
}
