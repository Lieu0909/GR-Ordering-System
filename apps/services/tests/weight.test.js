import assert from "node:assert/strict";
import test from "node:test";
import { formatWeightKg, parseWeightKg, roundWeightKg, stripWeightSuffix } from "../utils-services/src/weight.js";

test("parseWeightKg rejects zero and rounds to 3 decimals", () => {
  assert.equal(parseWeightKg("0.5"), 0.5);
  assert.equal(roundWeightKg(0.1 + 0.2), 0.3);
  assert.throws(() => parseWeightKg(0), /greater than 0/);
});

test("stripWeightSuffix removes a matching display suffix only", () => {
  assert.equal(formatWeightKg(0.5), "0.5kg");
  assert.equal(stripWeightSuffix("Roasted Pork (0.5kg)", 0.5), "Roasted Pork");
  assert.equal(stripWeightSuffix("烧肉（1kg）", 1), "烧肉");
  assert.equal(stripWeightSuffix("Roasted Pork (1kg)", 0.5), "Roasted Pork (1kg)");
});
