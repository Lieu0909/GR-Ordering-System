export type ReportOrderLine = {
  name: string;
  quantity: number;
  options: string[];
  remarks: string;
};

export function formatOrderLine(name: string, quantity: number): string {
  return `- ${name} * ${quantity}`;
}

export function formatOrderExport(lines: ReportOrderLine[]): string {
  return lines
    .flatMap((line) => {
      const rows = [formatOrderLine(line.name, line.quantity)];
      for (const option of line.options) rows.push(`  ${option}`);
      if (line.remarks.trim()) rows.push(`  ${line.remarks.trim()}`);
      return rows;
    })
    .join("\n");
}

export function collapsedOrderSummary(lines: ReportOrderLine[]): string {
  if (lines.length === 0) return "—";
  const first = formatOrderLine(lines[0].name, lines[0].quantity);
  return lines.length === 1 ? first : `${first} +${lines.length - 1}`;
}
