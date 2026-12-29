import assert from "node:assert/strict";
import test from "node:test";
import { userPayIssue } from "../src/utils/money.ts";
import { t } from "../src/utils/i18n.ts";

test("empty User Pay is allowed for unpaid orders", () => {
  assert.equal(userPayIssue(null, 25, "UNPAID"), null);
  assert.equal(userPayIssue(null, 25), null);
});

test("User Pay below Sum Total is rejected", () => {
  assert.equal(userPayIssue(20, 25, "UNPAID"), "below_total");
  assert.equal(userPayIssue(25, 25, "UNPAID"), null);
  assert.equal(userPayIssue(30, 25, "PAID"), null);
});

test("Paid orders cannot keep an amount below Sum Total", () => {
  assert.equal(userPayIssue(null, 25, "PAID"), "paid_below_total");
  assert.equal(userPayIssue(10, 25, "PAID"), "below_total");
});

test("User Pay error message is translated", () => {
  assert.equal(t("en", "toast.needPay"), "User Pay cannot be less than Sum Total.");
  assert.equal(t("zh", "toast.needPay"), "顾客付款不能少于合计。");
});
