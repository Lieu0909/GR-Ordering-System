import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import { t } from "../src/utils/i18n.ts";

async function read(path: string) {
  return readFile(resolve(path), "utf8");
}

test("page body is the shared vertical scroll region", async () => {
  const css = await read("src/styles/global.css");
  const pageBody = await read("src/components/layout/PageBody.tsx");
  assert.match(pageBody, /data-scroll-region="page"/);
  assert.match(css, /\.page-body \{[\s\S]*overflow-y:\s*auto/);
  assert.match(css, /\.page-body \{[\s\S]*min-height:\s*0/);
  assert.match(css, /\.page-body \{[\s\S]*-webkit-overflow-scrolling:\s*touch/);
  assert.match(css, /\.app-shell \{[\s\S]*max-height:\s*100dvh/);
  assert.match(css, /\.app-main \{[\s\S]*overflow:\s*hidden/);
});

test("settings panels do not clip long content", async () => {
  const css = await read("src/styles/global.css");
  assert.match(css, /\.settings-panel \{[\s\S]*overflow:\s*visible/);
  assert.match(css, /\.profile-settings-modern \{[\s\S]*overflow:\s*visible/);
  for (const file of [
    "src/components/setting/GeneralSettingsPage.tsx",
    "src/components/setting/ProfileSettingsPage.tsx",
    "src/components/setting/PreOrderSettingsPage.tsx",
    "src/components/setting/EmployeesPage.tsx",
  ]) {
    const source = await read(file);
    assert.match(source, /<PageBody>/);
  }
});

test("modals keep header and actions visible while the body scrolls", async () => {
  const css = await read("src/styles/global.css");
  const baseModal = await read("src/components/modals/BaseModal.tsx");
  const alertModal = await read("src/components/modals/AlertModal.tsx");
  assert.match(baseModal, /modal-panel/);
  assert.match(baseModal, /modal-head/);
  assert.match(baseModal, /modal-body/);
  assert.match(baseModal, /modal-footer/);
  assert.match(css, /\.modal-panel \{[\s\S]*overflow:\s*hidden/);
  assert.match(css, /\.modal-body \{[\s\S]*overflow-y:\s*auto/);
  assert.match(alertModal, /alert-modal-scroll/);
  assert.match(css, /\.alert-modal-scroll \{[\s\S]*overflow-y:\s*auto/);
  assert.match(css, /\.alert-modal-actions \{[\s\S]*flex:\s*0 0 auto/);
  assert.match(css, /\.image-crop-card \{[\s\S]*overflow-y:\s*auto/);
  assert.match(css, /\.image-crop-card \{[\s\S]*max-height:/);
});

test("order listing and report keep a table on small screens", async () => {
  const listing = await read("src/components/listing/OrderListingPage.tsx");
  const report = await read("src/components/report/ReportPage.tsx");
  assert.match(listing, /listing-table-wrap/);
  assert.doesNotMatch(listing, /stack-cards/);
  assert.doesNotMatch(listing, /desktop-only/);
  assert.match(report, /report-table-wrap/);
  assert.doesNotMatch(report, /stack-cards/);
  assert.match(report, /report-table/);
  const css = await read("src/styles/global.css");
  assert.match(css, /\.panel\.is-empty \.table-wrap \{[\s\S]*min-height:\s*auto/);
});

test("editing an order keeps the loaded payment status when self confirm is off", async () => {
  const source = await read("src/components/pos/OrderFormPage.tsx");
  assert.match(source, /orderId\s*\?\s*form\.draft\.payment_status/);
  assert.match(source, /default_payment_status === "PAID"/);
});

test("default payment status strings exist in English and Chinese", () => {
  assert.equal(t("en", "settings.defaultPayment"), "Default Payment Status");
  assert.equal(t("zh", "settings.defaultPayment"), "默认付款状态");
  assert.equal(t("en", "settings.defaultPaid"), "Paid");
  assert.equal(t("zh", "settings.defaultUnpaid"), "未付");
});
