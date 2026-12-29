export type WeightUnit = "kg" | "只";
export type WeightLocale = "en" | "zh";

export function roundWeightKg(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

export function normalizeWeightUnit(unit?: string | null): WeightUnit {
  return unit === "只" ? "只" : "kg";
}

export function formatWeightKg(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "";
  return `${roundWeightKg(value)}kg`;
}

function formatPieceZh(value: number): string {
  const amount = roundWeightKg(value);
  if (amount === 0.5) return "半只";
  if (amount === 1) return "一只";
  if (amount === 1.5) return "一只半";
  if (amount === 2) return "两只";
  return `${amount}只`;
}

function formatPieceEn(value: number): string {
  const amount = roundWeightKg(value);
  if (amount === 1 || amount === 0.5) return `${amount} pc`;
  return `${amount} pcs`;
}

export function formatWeightUnitLabel(unit: WeightUnit | string | null | undefined, locale: WeightLocale = "en"): string {
  if (normalizeWeightUnit(unit) === "kg") return "kg";
  return locale === "zh" ? "只" : "pc";
}

export function formatWeightValue(
  value: number | null | undefined,
  unit: WeightUnit | string | null | undefined = "kg",
  locale: WeightLocale = "en",
): string {
  if (value === null || value === undefined || !Number.isFinite(value) || value <= 0) return "";
  if (normalizeWeightUnit(unit) === "只") {
    return locale === "zh" ? formatPieceZh(value) : formatPieceEn(value);
  }
  return formatWeightKg(value);
}

const SIZE_SUFFIX_RE =
  /[(（]\s*(?:[0-9]+(?:\.[0-9]+)?\s*kg|半只|一只半|一只|两只|[0-9]+(?:\.[0-9]+)?\s*只|Half|[0-9]+(?:\.[0-9]+)?\s*pcs?)\s*[)）]\s*$/i;

export function formatWeightSuffix(
  weightKg?: number | null,
  unit?: WeightUnit | string | null,
  locale: WeightLocale = "en",
): string {
  const label = formatWeightValue(weightKg, unit, locale);
  return label ? `(${label})` : "";
}

export function stripWeightSuffix(
  name: string,
  weightKg?: number | null,
  unit?: WeightUnit | string | null,
): string {
  const text = name.trim();
  if (!text || !formatWeightValue(weightKg, unit, "en")) return text;
  return text.replace(SIZE_SUFFIX_RE, "").trim();
}

export function itemNameWithWeight(
  name: string,
  weightKg?: number | null,
  unit?: WeightUnit | string | null,
  locale: WeightLocale = "en",
): string {
  const suffix = formatWeightSuffix(weightKg, unit, locale);
  if (!suffix) return name;
  const trimmed = name.trim();
  if (SIZE_SUFFIX_RE.test(trimmed)) {
    const stripped = trimmed.replace(SIZE_SUFFIX_RE, "").trim();
    const existing = trimmed.slice(stripped.length).trim();
    const zhSuffix = formatWeightSuffix(weightKg, unit, "zh");
    const enSuffix = formatWeightSuffix(weightKg, unit, "en");
    const fullWidth = (value: string) => value.replace("(", "（").replace(")", "）");
    if ([suffix, zhSuffix, enSuffix, fullWidth(zhSuffix), fullWidth(enSuffix)].includes(existing)) {
      return name;
    }
  }
  return `${name} ${suffix}`;
}

export type WeightSummaryPart = {
  weight_kg: number;
  quantity: number;
  weight_unit?: WeightUnit | string | null;
};

export function formatWeightBreakdown(parts: WeightSummaryPart[], locale: WeightLocale = "en"): string {
  const usable = parts.filter((part) => part.weight_kg > 0 && part.quantity > 0);
  if (!usable.length) return "";
  return (["kg", "只"] as WeightUnit[])
    .map((unit) => {
      const sameUnit = usable.filter((part) => normalizeWeightUnit(part.weight_unit) === unit);
      if (!sameUnit.length) return "";
      const pieces = sameUnit.flatMap((part) =>
        Array.from({ length: part.quantity }, () => formatWeightValue(part.weight_kg, unit, locale)),
      );
      const total = roundWeightKg(sameUnit.reduce((sum, part) => sum + part.weight_kg * part.quantity, 0));
      return `${pieces.join(" + ")} = ${formatWeightValue(total, unit, locale)}`;
    })
    .filter(Boolean)
    .join(" · ");
}

export function sumWeightKg(parts: WeightSummaryPart[]): number {
  return roundWeightKg(parts.reduce((sum, part) => sum + part.weight_kg * part.quantity, 0));
}

export function sumByUnit(parts: WeightSummaryPart[]): Record<WeightUnit, number> {
  const totals: Record<WeightUnit, number> = { kg: 0, 只: 0 };
  for (const part of parts) {
    if (!(part.weight_kg > 0) || !(part.quantity > 0)) continue;
    const unit = normalizeWeightUnit(part.weight_unit);
    totals[unit] = roundWeightKg(totals[unit] + part.weight_kg * part.quantity);
  }
  return totals;
}

export function formatUnitTotals(
  totals: Partial<Record<WeightUnit, number>> | null | undefined,
  locale: WeightLocale = "en",
): string {
  if (!totals) return "";
  return (["kg", "只"] as WeightUnit[])
    .filter((unit) => (totals[unit] ?? 0) > 0)
    .map((unit) => formatWeightValue(totals[unit], unit, locale))
    .join(" · ");
}
