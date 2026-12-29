import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import ExcelJS from "exceljs";
import { SHOP_NAME, SHOP_TIMEZONE } from "@/constants";
import { exportPalette } from "@/styles/colorPalette";
import type { Locale, ReportRow } from "@/types";
import { t } from "@/utils/i18n";
import { flattenOrderLines, formatOrderExport } from "@/utils/orderLines";

function colorPaletteHex(rgb: [number, number, number]) {
  return rgb.map((part) => part.toString(16).padStart(2, "0")).join("").toUpperCase();
}

export const PDF_FONT_FILE = "NotoSansSC-Regular.ttf";
export const PDF_FONT_NAME = "NotoSansSC";
export const PDF_FONT_URL = `/fonts/${PDF_FONT_FILE}`;

export type ReportExportLabels = {
  title: string;
  fileStem: string;
  receiptId: string;
  pickupDate: string;
  pickupTime: string;
  order: string;
  sum: string;
  payment: string;
  status: string;
  dateRange: string;
  page: string;
  paymentStatus: Record<string, string>;
  orderStatus: Record<string, string>;
};

export type ReportExportOptions = {
  locale: Locale;
  fromDateTime?: string;
  toDateTime?: string;
  now?: Date;
  fontBytes?: ArrayBuffer | Uint8Array;
  companyName?: string;
};

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function shopStampParts(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: SHOP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  return Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]));
}

/** Shop-local `DDMMYYYYHHmmss` stamp in UTC+8. */
export function shopExportStamp(date = new Date()): string {
  const parts = shopStampParts(date);
  return `${parts.day}${parts.month}${parts.year}${parts.hour}${parts.minute}${parts.second}`;
}

export function exportFilename(name: string, extension: "pdf" | "xlsx", date = new Date()): string {
  const stem = name.trim().replaceAll(/\s+/g, "_") || "export";
  return `${stem}_${shopExportStamp(date)}.${extension}`;
}

export function reportExportLabels(locale: Locale, companyName = SHOP_NAME): ReportExportLabels {
  return {
    title: `${t(locale, "report.title")} — ${companyName.trim() || SHOP_NAME}`,
    fileStem: t(locale, "report.exportFileStem"),
    receiptId: t(locale, "report.receiptId"),
    pickupDate: t(locale, "report.pickupDate"),
    pickupTime: t(locale, "report.pickupTime"),
    order: t(locale, "report.order"),
    sum: t(locale, "report.sum"),
    payment: t(locale, "report.payment"),
    status: t(locale, "report.status"),
    dateRange: t(locale, "report.exportDateRange"),
    page: t(locale, "report.exportPage"),
    paymentStatus: {
      PAID: t(locale, "status.PAID"),
      UNPAID: t(locale, "status.UNPAID"),
    },
    orderStatus: {
      PRE_ORDER: t(locale, "status.PRE_ORDER"),
      TAKEN: t(locale, "status.TAKEN"),
      CANCELLED: t(locale, "status.CANCELLED"),
      ARCHIVED: t(locale, "status.ARCHIVED"),
    },
  };
}

function formatRangeBound(value?: string) {
  return value?.trim().replace("T", " ") ?? "";
}

export function formatExportDateRange(fromDateTime?: string, toDateTime?: string, locale: Locale = "zh") {
  const from = formatRangeBound(fromDateTime);
  const to = formatRangeBound(toDateTime);
  if (!from && !to) return t(locale, "report.allStatuses");
  if (from && to) return `${from} – ${to}`;
  return from || to;
}

function orderExportText(row: ReportRow, locale: Locale) {
  return formatOrderExport(row.items?.length ? row.items : [], locale) || row.order;
}

function bytesToBase64(bytes: Uint8Array) {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }
  let binary = "";
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

let cachedFontBase64: string | null = null;

export async function loadPdfFontBase64(fontBytes?: ArrayBuffer | Uint8Array): Promise<string> {
  if (fontBytes) {
    const bytes = fontBytes instanceof Uint8Array ? fontBytes : new Uint8Array(fontBytes);
    return bytesToBase64(bytes);
  }
  if (cachedFontBase64) return cachedFontBase64;
  const response = await fetch(PDF_FONT_URL);
  if (!response.ok) {
    throw new Error("Unable to load the PDF Chinese font");
  }
  cachedFontBase64 = bytesToBase64(new Uint8Array(await response.arrayBuffer()));
  return cachedFontBase64;
}

function registerPdfFont(doc: jsPDF, fontBase64: string) {
  doc.addFileToVFS(PDF_FONT_FILE, fontBase64);
  doc.addFont(PDF_FONT_FILE, PDF_FONT_NAME, "normal");
  doc.addFont(PDF_FONT_FILE, PDF_FONT_NAME, "bold");
  doc.setFont(PDF_FONT_NAME, "normal");
}

function paymentLabel(labels: ReportExportLabels, value: string) {
  return labels.paymentStatus[value] ?? value;
}

function statusLabel(labels: ReportExportLabels, value: string) {
  return labels.orderStatus[value] ?? value;
}

export async function buildExcelBuffer(rows: ReportRow[], options: ReportExportOptions): Promise<ArrayBuffer> {
  const labels = reportExportLabels(options.locale, options.companyName);
  const colors = exportPalette();
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(labels.fileStem.slice(0, 31) || "Report");
  sheet.columns = [
    { header: labels.receiptId, key: "receipt", width: 22 },
    { header: labels.pickupDate, key: "date", width: 14 },
    { header: labels.pickupTime, key: "time", width: 12 },
    { header: labels.order, key: "order", width: 42, style: { alignment: { wrapText: true, vertical: "top" } } },
    { header: labels.sum, key: "sum", width: 10 },
    { header: labels.payment, key: "payment", width: 14 },
    { header: labels.status, key: "status", width: 14 },
  ];
  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: `FF${colorPaletteHex(colors.headerText)}` } };
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: `FF${colorPaletteHex(colors.header)}` },
    };
  });
  sheet.getColumn(4).alignment = { wrapText: true, vertical: "top" };
  for (const row of rows) {
    const excelRow = sheet.addRow({
      receipt: row.receipt_id,
      date: row.pickup_date,
      time: row.pickup_time,
      order: orderExportText(row, options.locale),
      sum: Number(row.sum_total.toFixed(2)),
      payment: paymentLabel(labels, row.payment_status),
      status: statusLabel(labels, row.status),
    });
    excelRow.getCell(4).alignment = { wrapText: true, vertical: "top" };
    excelRow.alignment = { vertical: "top" };
  }
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer as ArrayBuffer;
}

export async function downloadExcel(rows: ReportRow[], options: ReportExportOptions) {
  const labels = reportExportLabels(options.locale, options.companyName);
  const buffer = await buildExcelBuffer(rows, options);
  downloadBlob(
    new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
    exportFilename(labels.fileStem, "xlsx", options.now),
  );
}

function drawOrderCell(
  doc: jsPDF,
  row: ReportRow,
  cell: { x: number; y: number; width: number; height: number },
  locale: Locale,
) {
  const lines = flattenOrderLines(row.items?.length ? row.items : [], locale);
  const colors = exportPalette();
  const paddingX = 2;
  const paddingY = 3.2;
  let cursorY = cell.y + paddingY;
  doc.setFont(PDF_FONT_NAME, "normal");
  for (const line of lines) {
    const detail = line.kind === "detail";
    doc.setFontSize(detail ? 7 : 9);
    doc.setTextColor(...(detail ? colors.detail : colors.text));
    const text = detail ? line.text.replace(/^•\s*/, "") : line.text;
    const wrapped = doc.splitTextToSize(text, cell.width - paddingX * 2 - (detail ? 4 : 0)) as string[];
    for (const part of wrapped) {
      doc.text(part, cell.x + paddingX + (detail ? 4 : 0), cursorY);
      cursorY += detail ? 3.4 : 4.2;
    }
  }
  doc.setTextColor(...colors.text);
  doc.setFontSize(9);
}

export async function buildPdfDocument(rows: ReportRow[], options: ReportExportOptions): Promise<jsPDF> {
  const labels = reportExportLabels(options.locale, options.companyName);
  const colors = exportPalette();
  const fontBase64 = await loadPdfFontBase64(options.fontBytes);
  const doc = new jsPDF({ orientation: "landscape", compress: true });
  registerPdfFont(doc, fontBase64);

  const rangeText = `${labels.dateRange}: ${formatExportDateRange(options.fromDateTime, options.toDateTime, options.locale)}`;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  autoTable(doc, {
    startY: 24,
    tableWidth: pageWidth - 24,
    margin: { top: 24, left: 12, right: 12, bottom: 16 },
    styles: {
      font: PDF_FONT_NAME,
      fontStyle: "normal",
      fontSize: 9,
      cellPadding: 2,
      valign: "top",
      overflow: "linebreak",
      textColor: colors.text,
    },
    headStyles: {
      font: PDF_FONT_NAME,
      fontStyle: "bold",
      fillColor: colors.header,
      textColor: colors.headerText,
      valign: "middle",
    },
    columnStyles: {
      0: { cellWidth: 42 },
      1: { cellWidth: 28 },
      2: { cellWidth: 24 },
      3: { cellWidth: "auto" },
      4: { cellWidth: 22 },
      5: { cellWidth: 28 },
      6: { cellWidth: 30 },
    },
    head: [[labels.receiptId, labels.pickupDate, labels.pickupTime, labels.order, labels.sum, labels.payment, labels.status]],
    body: rows.map((row) => [
      row.receipt_id,
      row.pickup_date,
      row.pickup_time,
      orderExportText(row, options.locale),
      row.sum_total.toFixed(2),
      paymentLabel(labels, row.payment_status),
      statusLabel(labels, row.status),
    ]),
    showHead: "everyPage",
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 3) {
        data.cell.styles.minCellHeight = Math.max(10, flattenOrderLines(rows[data.row.index]?.items ?? [], options.locale).length * 4.4);
        data.cell.text = [""];
      }
    },
    didDrawCell: (data) => {
      if (data.section === "body" && data.column.index === 3) {
        const row = rows[data.row.index];
        if (row) drawOrderCell(doc, row, data.cell, options.locale);
      }
    },
    didDrawPage: () => {
      doc.setFont(PDF_FONT_NAME, "bold");
      doc.setFontSize(14);
      doc.setTextColor(...colors.text);
      doc.text(labels.title, 12, 12);
      doc.setFont(PDF_FONT_NAME, "normal");
      doc.setFontSize(9);
      doc.text(rangeText, 12, 18);
    },
  });

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setFont(PDF_FONT_NAME, "normal");
    doc.setFontSize(8);
    doc.setTextColor(...colors.page);
    const label = labels.page.replace("{page}", String(page)).replace("{pages}", String(pageCount));
    doc.text(label, pageWidth - 12, pageHeight - 8, { align: "right" });
  }

  return doc;
}

export async function buildPdfBytes(rows: ReportRow[], options: ReportExportOptions): Promise<Uint8Array> {
  const doc = await buildPdfDocument(rows, options);
  return new Uint8Array(doc.output("arraybuffer"));
}

export async function downloadPdf(rows: ReportRow[], options: ReportExportOptions) {
  const labels = reportExportLabels(options.locale, options.companyName);
  const doc = await buildPdfDocument(rows, options);
  doc.save(exportFilename(labels.fileStem, "pdf", options.now));
}
