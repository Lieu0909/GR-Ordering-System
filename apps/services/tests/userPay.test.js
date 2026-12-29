import assert from "node:assert/strict";
import test from "node:test";
import { assertUserPay } from "../items-service/src/services/orderService.js";

test("assertUserPay allows empty unpaid amounts and rejects short payments", () => {
  assert.doesNotThrow(() => assertUserPay(null, 12, "UNPAID"));
  assert.doesNotThrow(() => assertUserPay(12, 12, "PAID"));
  assert.throws(() => assertUserPay(8, 12, "UNPAID"), /cannot be less than Sum Total/);
  assert.throws(() => assertUserPay(null, 12, "PAID"), /cannot be less than Sum Total/);
  assert.throws(() => assertUserPay(8, 12, "PAID"), /cannot be less than Sum Total/);
});
