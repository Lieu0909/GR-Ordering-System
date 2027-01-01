import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  RECEIPT_PREFIX,
  RECEIPT_SEQUENCE_START,
  SESSION_EXPIRED_CODE,
  SESSION_TTL_SECONDS,
  SHOP_NAME,
  SHOP_TIMEZONE,
} from "../utils-services/src/constants.js";

test("pagination and shop constants match the MVP spec", () => {
  assert.equal(DEFAULT_PAGE_SIZE, 20);
  assert.equal(MAX_PAGE_SIZE, 50);
  assert.equal(SHOP_NAME, "老香港油鸡");
  assert.equal(SHOP_TIMEZONE, "Asia/Kuala_Lumpur");
  assert.equal(RECEIPT_PREFIX, "O");
  assert.equal(RECEIPT_SEQUENCE_START, 100000);
  assert.deepEqual(ORDER_STATUSES, ["PRE_ORDER", "TAKEN", "CANCELLED", "ARCHIVED"]);
  assert.deepEqual(PAYMENT_STATUSES, ["PAID", "UNPAID"]);
  assert.equal(SESSION_TTL_SECONDS, 3 * 60 * 60);
  assert.equal(SESSION_EXPIRED_CODE, "SESSION_EXPIRED");
});
