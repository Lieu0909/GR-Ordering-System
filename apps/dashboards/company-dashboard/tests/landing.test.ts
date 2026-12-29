import assert from "node:assert/strict";
import test from "node:test";
import { landingPath } from "../src/utils/landing.ts";

test("landing prefers order listing, then the next permitted shop page", () => {
  assert.equal(landingPath(["MANAGE_LISTING", "MANAGE_ORDER_FORM"]), "/pre-order");
  assert.equal(landingPath(["MANAGE_ORDER_FORM"]), "/pre-order/new");
  assert.equal(landingPath(["MANAGE_MENU"]), "/pre-order/menu");
  assert.equal(landingPath(["MANAGE_REPORT"]), "/pre-order/report");
  assert.equal(landingPath(["MANAGE_PROFILE"]), "/setting/profile");
});
