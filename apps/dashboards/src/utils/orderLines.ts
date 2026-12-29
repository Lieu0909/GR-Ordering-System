import { itemNameWithWeight } from "@/utils/weight";

export type ReportOrderLine = {
  name: string;
  quantity: number;
  options: string[];
  remarks: string;
  weight_kg?: number | null;
};

export const REPORT_PREVIEW_LINES = 4;

export type FlatOrderLine = {
  text: string;
  kind: "item" | "detail";
};

export function formatOrderLine(name: string, quantity: number, weightKg?: number | null): string {
  return `• ${itemNameWithWeight(name, weightKg)} * ${quantity}`;
}

export function flattenOrderLines(lines: ReportOrderLine[]): FlatOrderLine[] {
  return lines.flatMap((line) => {
    const rows: FlatOrderLine[] = [{ text: formatOrderLine(line.name, line.quantity, line.weight_kg), kind: "item" }];
    for (const option of line.options) rows.push({ text: `• ${option}`, kind: "detail" });
    if (line.remarks.trim()) rows.push({ text: `• ${line.remarks.trim()}`, kind: "detail" });
    return rows;
  });
}

export function countOrderLines(lines: ReportOrderLine[]): number {
  return flattenOrderLines(lines).length;
}

export function formatOrderExport(lines: ReportOrderLine[]): string {
  return flattenOrderLines(lines)
    .map((line) => (line.kind === "detail" ? `  ${line.text}` : line.text))
    .join("\n");
}

export function collapsedOrderSummary(lines: ReportOrderLine[]): string {
  if (lines.length === 0) return "—";
  const first = formatOrderLine(lines[0].name, lines[0].quantity, lines[0].weight_kg);
  return lines.length === 1 ? first : `${first} +${lines.length - 1}`;
}
