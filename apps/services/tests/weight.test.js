import assert from "node:assert/strict";
import test from "node:test";
import { findWeightOption, parseWeightKg, parseWeightOptions, roundWeightKg } from "../utils-services/src/weight.js";

test("parseWeightKg rejects zero and rounds to 3 decimals", () => {
  assert.equal(parseWeightKg("0.5"), 0.5);
  assert.equal(roundWeightKg(0.1 + 0.2), 0.3);
  assert.throws(() => parseWeightKg(0), /greater than 0/);
});

test("parseWeightOptions requires unique positive weights and prices", () => {
  const options = parseWeightOptions(
    [
      { weight_kg: 0.5, price: 24 },
      { weight_kg: 1, price: 48 },
    ],
    { required: true },
  );
  assert.equal(options.length, 2);
  assert.equal(findWeightOption(options, 0.5)?.price, 24);
  assert.equal(findWeightOption(options, 1.2), null);
  assert.throws(() => parseWeightOptions([{ weight_kg: 0.5, price: 24 }, { weight_kg: 0.5, price: 20 }]), /Duplicate/);
  assert.throws(() => parseWeightOptions([], { required: true }), /at least one weight/);
});
