import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import {
  buildExcelBuffer,
  buildPdfBytes,
  exportFilename,
  reportExportLabels,
  shopExportStamp,
} from "../src/utils/exportFiles.ts";
import type { ReportRow } from "../src/types/index.ts";

const sampleRows: ReportRow[] = [
  {
    id: "1",
    receipt_id: "O100000-20261229",
    pickup_at: "2026-12-29T03:30:00.000Z",
    pickup_date: "2026-12-29",
    pickup_time: "11:30",
    order: "",
    items: [
      { name: "油鸡", quantity: 1, options: ["少辣", "多辣"], remarks: "走甜豉油" },
      { name: "Rice", quantity: 1, options: [], remarks: "" },
    ],
    sum_total: 18,
    payment_status: "PAID",
    status: "PRE_ORDER",
  },
];

test("export filenames use shop-local DDMMYYYYHHmmss", () => {
  const stamp = shopExportStamp(new Date("2026-12-29T03:43:00.000Z"));
  assert.equal(stamp, "29122026114300");
  assert.equal(exportFilename("Pre-Order_Report", "pdf", new Date("2026-12-29T03:43:00.000Z")), "Pre-Order_Report_29122026114300.pdf");
  assert.equal(exportFilename("预订单报表", "xlsx", new Date("2026-12-29T03:43:00.000Z")), "预订单报表_29122026114300.xlsx");
});

test("export labels follow the current UI language", () => {
  const zh = reportExportLabels("zh");
  const en = reportExportLabels("en");
  assert.equal(zh.paymentStatus.PAID, "已付");
  assert.equal(zh.orderStatus.PRE_ORDER, "预订单");
  assert.equal(en.paymentStatus.UNPAID, "Unpaid");
  assert.equal(en.orderStatus.TAKEN, "Taken");
  assert.equal(en.fileStem, "Pre-Order_Report");
});

test("PDF export embeds Chinese text with a reasonable file size", async () => {
  const fontCandidates = [
    resolve(process.cwd(), "public/fonts/NotoSansSC-Regular.ttf"),
    resolve(process.cwd(), "apps/dashboards/company-dashboard/public/fonts/NotoSansSC-Regular.ttf"),
  ];
  let fontBytes: Uint8Array | null = null;
  for (const path of fontCandidates) {
    try {
      fontBytes = new Uint8Array(await readFile(path));
      break;
    } catch {
      // Try the next candidate path.
    }
  }
  assert.ok(fontBytes, "Noto Sans SC TTF is bundled for PDF export");
  const pdf = await buildPdfBytes(sampleRows, {
    locale: "zh",
    fromDateTime: "2026-12-01T00:00",
    toDateTime: "2026-12-31T23:59",
    fontBytes,
  });
  assert.ok(pdf.byteLength > 1000);
  assert.ok(pdf.byteLength < 400_000, `PDF should stay subsetted, got ${pdf.byteLength} bytes`);

  const dir = await mkdtemp(resolve(tmpdir(), "gr-pdf-"));
  const pdfPath = resolve(dir, "report.pdf");
  await writeFile(pdfPath, pdf);
  const text = execFileSync("pdftotext", ["-layout", pdfPath, "-"], { encoding: "utf8" });
  assert.match(text, /预订单报表/);
  assert.match(text, /老香港油鸡/);
  assert.match(text, /油鸡/);
  assert.match(text, /少辣/);
  assert.match(text, /已付/);
  assert.match(text, /预订单/);
  assert.doesNotMatch(text, /PRE_ORDER/);
  assert.doesNotMatch(text, /\bPAID\b/);
});

test("Excel export keeps wrapped order lines and localized labels", async () => {
  const buffer = await buildExcelBuffer(sampleRows, { locale: "zh" });
  const ExcelJS = (await import("exceljs")).default;
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  const sheet = workbook.worksheets[0];
  assert.equal(sheet.getRow(1).getCell(1).value, "单据编号");
  assert.equal(sheet.getRow(2).getCell(6).value, "已付");
  assert.equal(sheet.getRow(2).getCell(7).value, "预订单");
  const order = String(sheet.getRow(2).getCell(4).value ?? "");
  assert.match(order, /油鸡/);
  assert.match(order, /少辣/);
  assert.equal(Boolean(sheet.getRow(2).getCell(4).alignment?.wrapText || sheet.getColumn(4).alignment?.wrapText), true);
  assert.match(order, /\n/);
});
