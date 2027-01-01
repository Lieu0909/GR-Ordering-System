import assert from "node:assert/strict";
import test from "node:test";
import { parseNonNegativeInt } from "../utils-services/src/http.js";

test("parseNonNegativeInt accepts zero and positive integers", () => {
  assert.equal(parseNonNegativeInt(0, "sort_order"), 0);
  assert.equal(parseNonNegativeInt("0", "sort_order"), 0);
  assert.equal(parseNonNegativeInt(4, "sort_order"), 4);
  assert.equal(parseNonNegativeInt("12", "sort_order"), 12);
});

test("parseNonNegativeInt rejects negatives, fractions, and non-numeric values", () => {
  for (const value of [-1, "-1", 1.5, "1.5", "", "abc", null, undefined]) {
    assert.throws(() => parseNonNegativeInt(value, "sort_order"), /non-negative integer/);
  }
});
