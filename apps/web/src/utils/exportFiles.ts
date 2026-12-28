import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";
import type { ReportRow } from "@/types";
import { formatOrderExport } from "@/utils/orderLines";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function exportOrderText(row: ReportRow) {
  return formatOrderExport(row.items?.length ? row.items : []);
}

export function downloadExcel(rows: ReportRow[], filename = "pre-order-report.xlsx") {
  const sheet = XLSX.utils.json_to_sheet(
    rows.map((row) => ({
      "Receipt Id": row.receipt_id,
      "Pick Up Date": row.pickup_date,
      "Pick Up Time": row.pickup_time,
      Order: exportOrderText(row) || row.order,
      Sum: row.sum_total,
      "Paid/Unpaid": row.payment_status,
      Status: row.status,
    })),
  );
  const range = XLSX.utils.decode_range(sheet["!ref"] ?? "A1");
  for (let row = range.s.r + 1; row <= range.e.r; row += 1) {
    const cell = sheet[XLSX.utils.encode_cell({ r: row, c: 3 })];
    if (cell) cell.s = { alignment: { wrapText: true, vertical: "top" } };
  }
  sheet["!cols"] = [{ wch: 20 }, { wch: 14 }, { wch: 12 }, { wch: 36 }, { wch: 10 }, { wch: 12 }, { wch: 12 }];
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Report");
  const buffer = XLSX.write(book, { bookType: "xlsx", type: "array", cellStyles: true });
  downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), filename);
}

export function downloadPdf(rows: ReportRow[], filename = "pre-order-report.pdf") {
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(14);
  doc.text("Pre-Order Report — 老香港油鸡", 14, 16);
  doc.setFontSize(9);
  const headers = ["Receipt Id", "Pick Up Date", "Pick Up Time", "Order", "Sum", "Paid/Unpaid", "Status"];
  const columns = [14, 48, 82, 112, 188, 214, 246];
  let y = 26;
  headers.forEach((header, index) => doc.text(header, columns[index], y));
  y += 8;

  for (const row of rows) {
    const orderLines = (exportOrderText(row) || row.order).split("\n");
    const blockHeight = Math.max(8, orderLines.length * 5);
    if (y + blockHeight > 190) {
      doc.addPage();
      y = 16;
    }
    doc.text(row.receipt_id, columns[0], y);
    doc.text(row.pickup_date, columns[1], y);
    doc.text(row.pickup_time, columns[2], y);
    orderLines.forEach((line, index) => doc.text(line, columns[3], y + index * 5));
    doc.text(row.sum_total.toFixed(2), columns[4], y);
    doc.text(row.payment_status, columns[5], y);
    doc.text(row.status, columns[6], y);
    y += blockHeight + 3;
  }

  doc.save(filename);
}
