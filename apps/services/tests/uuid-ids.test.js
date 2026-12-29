import assert from "node:assert/strict";
import test from "node:test";
import { parseId } from "../utils-services/src/http.js";

test("parseId accepts UUID strings and rejects integer ids", () => {
  const id = "134b7e0e-e1cb-4738-9440-b05b54df3770";
  assert.equal(parseId(id), id);
  assert.throws(() => parseId("1"), /Invalid id/);
  assert.throws(() => parseId("not-a-uuid"), /Invalid id/);
});
