import { itemNameWithWeight, type WeightLocale, type WeightUnit } from "@/utils/weight";

export type ReportOrderLine = {
  name: string;
  quantity: number;
  options: string[];
  remarks: string;
  weight_kg?: number | null;
  weight_unit?: WeightUnit | string | null;
};

export const REPORT_PREVIEW_LINES = 4;

export type FlatOrderLine = {
  text: string;
  kind: "item" | "detail";
};

export function formatOrderLine(
  name: string,
  quantity: number,
  weightKg?: number | null,
  unit?: WeightUnit | string | null,
  locale: WeightLocale = "en",
): string {
  return `• ${itemNameWithWeight(name, weightKg, unit, locale)} * ${quantity}`;
}

export function flattenOrderLines(lines: ReportOrderLine[], locale: WeightLocale = "en"): FlatOrderLine[] {
  return lines.flatMap((line) => {
    const rows: FlatOrderLine[] = [
      { text: formatOrderLine(line.name, line.quantity, line.weight_kg, line.weight_unit, locale), kind: "item" },
    ];
    for (const option of line.options) rows.push({ text: `• ${option}`, kind: "detail" });
    if (line.remarks.trim()) rows.push({ text: `• ${line.remarks.trim()}`, kind: "detail" });
    return rows;
  });
}

export function countOrderLines(lines: ReportOrderLine[]): number {
  return flattenOrderLines(lines).length;
}

export function formatOrderExport(lines: ReportOrderLine[], locale: WeightLocale = "en"): string {
  return flattenOrderLines(lines, locale)
    .map((line) => (line.kind === "detail" ? `  ${line.text}` : line.text))
    .join("\n");
}

export function collapsedOrderSummary(lines: ReportOrderLine[], locale: WeightLocale = "en"): string {
  if (lines.length === 0) return "—";
  const first = formatOrderLine(lines[0].name, lines[0].quantity, lines[0].weight_kg, lines[0].weight_unit, locale);
  return lines.length === 1 ? first : `${first} +${lines.length - 1}`;
}
