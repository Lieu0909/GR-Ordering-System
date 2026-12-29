import assert from "node:assert/strict";
import test from "node:test";
import { formatOrderLine } from "../src/utils/orderLines.ts";
import {
  formatWeightBreakdown,
  formatWeightKg,
  itemNameWithWeight,
  roundWeightKg,
  stripWeightSuffix,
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
