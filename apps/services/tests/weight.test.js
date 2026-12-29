import assert from "node:assert/strict";
import test from "node:test";
import {
  formatWeightKg,
  formatWeightValue,
  parseWeightKg,
  parseWeightUnit,
  roundWeightKg,
  stripWeightSuffix,
} from "../utils-services/src/weight.js";

test("parseWeightKg rejects zero and rounds to 3 decimals", () => {
  assert.equal(parseWeightKg("0.5"), 0.5);
  assert.equal(roundWeightKg(0.1 + 0.2), 0.3);
  assert.throws(() => parseWeightKg(0), /greater than 0/);
});

test("parseWeightUnit accepts kg and 只", () => {
  assert.equal(parseWeightUnit(undefined), "kg");
  assert.equal(parseWeightUnit("只"), "只");
  assert.throws(() => parseWeightUnit("lb"), /kg or 只/);
});

test("piece units format in Chinese and English", () => {
  assert.equal(formatWeightValue(0.5, "只", "zh"), "半只");
  assert.equal(formatWeightValue(1, "只", "zh"), "一只");
  assert.equal(formatWeightValue(2, "只", "zh"), "两只");
  assert.equal(formatWeightValue(1.5, "只", "zh"), "一只半");
  assert.equal(formatWeightValue(0.5, "只", "en"), "0.5 pc");
  assert.equal(formatWeightValue(1, "只", "en"), "1 pc");
  assert.equal(formatWeightValue(2, "只", "en"), "2 pcs");
});

test("stripWeightSuffix removes a matching display suffix only", () => {
  assert.equal(formatWeightKg(0.5), "0.5kg");
  assert.equal(stripWeightSuffix("Roasted Pork (0.5kg)", 0.5), "Roasted Pork");
  assert.equal(stripWeightSuffix("烧肉（1kg）", 1), "烧肉");
  assert.equal(stripWeightSuffix("烧肉（半只）", 0.5, "只"), "烧肉");
  assert.equal(stripWeightSuffix("Roasted Pork (Half)", 0.5, "只"), "Roasted Pork");
  assert.equal(stripWeightSuffix("Roasted Pork (0.5 pc)", 0.5, "只"), "Roasted Pork");
  assert.equal(stripWeightSuffix("Roasted Pork (1kg)", 0.5), "Roasted Pork");
  assert.equal(stripWeightSuffix("Roasted Pork", 0.5), "Roasted Pork");
});
