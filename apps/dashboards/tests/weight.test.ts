import assert from "node:assert/strict";
import test from "node:test";
import { formatOrderLine } from "../src/utils/orderLines.ts";
import {
  formatUnitTotals,
  formatWeightBreakdown,
  formatWeightKg,
  formatWeightUnitLabel,
  formatWeightValue,
  itemNameWithWeight,
  roundWeightKg,
  stripWeightSuffix,
  sumByUnit,
  sumWeightKg,
} from "../src/utils/weight.ts";

test("weight helpers avoid floating point noise", () => {
  assert.equal(roundWeightKg(0.1 + 0.2), 0.3);
  assert.equal(formatWeightKg(1.5), "1.5kg");
  assert.equal(itemNameWithWeight("Roasted Pork", 0.5), "Roasted Pork (0.5kg)");
  assert.equal(formatOrderLine("Roasted Pork", 2, 0.5), "• Roasted Pork (0.5kg) * 2");
});

test("display suffix is not repeated when the name already includes it", () => {
  assert.equal(itemNameWithWeight("Roasted Pork (0.5kg)", 0.5), "Roasted Pork (0.5kg)");
  assert.equal(itemNameWithWeight("烧肉（1kg）", 1), "烧肉（1kg）");
  assert.equal(stripWeightSuffix("Roasted Pork (0.5kg)", 0.5), "Roasted Pork");
  assert.equal(stripWeightSuffix("烧肉（1kg）", 1), "烧肉");
});

test("piece units format in Chinese and English", () => {
  assert.equal(formatWeightValue(0.5, "只", "zh"), "半只");
  assert.equal(formatWeightValue(1, "只", "zh"), "一只");
  assert.equal(formatWeightValue(2, "只", "zh"), "两只");
  assert.equal(formatWeightValue(1.5, "只", "zh"), "一只半");
  assert.equal(formatWeightValue(3, "只", "zh"), "3只");
  assert.equal(formatWeightValue(0.5, "只", "en"), "0.5 pc");
  assert.equal(formatWeightValue(1, "只", "en"), "1 pc");
  assert.equal(formatWeightValue(2, "只", "en"), "2 pcs");
  assert.equal(formatWeightUnitLabel("只", "en"), "pc");
  assert.equal(formatWeightUnitLabel("只", "zh"), "只");
  assert.equal(formatWeightUnitLabel("kg", "en"), "kg");
  assert.equal(itemNameWithWeight("烧肉", 0.5, "只", "zh"), "烧肉 (半只)");
  assert.equal(itemNameWithWeight("Roasted Pork", 0.5, "只", "en"), "Roasted Pork (0.5 pc)");
  assert.equal(stripWeightSuffix("Roasted Pork (Half)", 0.5, "只"), "Roasted Pork");
  assert.equal(stripWeightSuffix("Roasted Pork (0.5 pc)", 0.5, "只"), "Roasted Pork");
  assert.equal(formatOrderLine("烧肉", 1, 0.5, "只", "zh"), "• 烧肉 (半只) * 1");
});

test("weight breakdown sums sizes times quantity", () => {
  assert.equal(
    formatWeightBreakdown([
      { weight_kg: 0.5, quantity: 1 },
      { weight_kg: 1, quantity: 1 },
    ]),
    "0.5kg + 1kg = 1.5kg",
  );
  assert.equal(sumWeightKg([{ weight_kg: 0.5, quantity: 2 }, { weight_kg: 1, quantity: 1 }]), 2);
});

test("unit totals never add kg and 只 together", () => {
  const totals = sumByUnit([
    { weight_kg: 0.5, quantity: 2, weight_unit: "kg" },
    { weight_kg: 0.5, quantity: 1, weight_unit: "只" },
    { weight_kg: 1, quantity: 2, weight_unit: "只" },
  ]);
  assert.deepEqual(totals, { kg: 1, 只: 2.5 });
  assert.equal(formatUnitTotals(totals, "zh"), "1kg · 2.5只");
  assert.equal(formatUnitTotals(totals, "en"), "1kg · 2.5 pcs");
});
