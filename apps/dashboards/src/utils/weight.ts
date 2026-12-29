export function roundWeightKg(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

export function formatWeightKg(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "";
  const rounded = roundWeightKg(value);
  return `${rounded}kg`;
}

export function itemNameWithWeight(name: string, weightKg?: number | null): string {
  const weight = formatWeightKg(weightKg);
  return weight ? `${name} (${weight})` : name;
}

export function weightPriceRange(options: Array<{ price: number }>): { min: number; max: number } | null {
  if (!options.length) return null;
  const prices = options.map((option) => option.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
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
