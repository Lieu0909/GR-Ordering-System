import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";
import type { ReportRow } from "@/types";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadExcel(rows: ReportRow[], filename = "pre-order-report.xlsx") {
  const sheet = XLSX.utils.json_to_sheet(
    rows.map((row) => ({
      "Receipt Id": row.receipt_id,
      "Pick Up Date": row.pickup_date,
      "Pick Up Time": row.pickup_time,
      Order: row.order,
      Sum: row.sum_total,
      "Paid/Unpaid": row.payment_status,
      Status: row.status,
    })),
  );
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Report");
  const buffer = XLSX.write(book, { bookType: "xlsx", type: "array" });
  downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), filename);
}

export function downloadPdf(rows: ReportRow[], filename = "pre-order-report.pdf") {
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(14);
  doc.text("Pre-Order Report — 老香港油鸡", 14, 16);
  doc.setFontSize(9);
  const headers = ["Receipt Id", "Pick Up Date", "Pick Up Time", "Order", "Sum", "Paid/Unpaid", "Status"];
  const startY = 26;
  headers.forEach((header, index) => doc.text(header, 14 + index * 38, startY));
  rows.slice(0, 28).forEach((row, rowIndex) => {
    const y = startY + 8 + rowIndex * 6;
    const values = [
      row.receipt_id,
      row.pickup_date,
      row.pickup_time,
      row.order.slice(0, 28),
      row.sum_total.toFixed(2),
      row.payment_status,
      row.status,
    ];
    values.forEach((value, index) => doc.text(String(value), 14 + index * 38, y));
  });
  doc.save(filename);
}
