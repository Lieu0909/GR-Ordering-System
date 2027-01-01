import assert from "node:assert/strict";
import test from "node:test";
import {
  clampFabTop,
  defaultFabTop,
  isFabDrag,
  parseStoredFabTop,
} from "../src/utils/fabPosition.ts";

const viewport = { height: 800, insetTop: 20, insetBottom: 16 };

test("FAB stays inside the viewport and safe area", () => {
  assert.equal(clampFabTop(-40, 52, viewport), 32);
  assert.equal(clampFabTop(900, 52, viewport), 800 - 16 - 52 - 12);
  assert.equal(clampFabTop(240, 52, viewport), 240);
});

test("default FAB position sits above the lower safe area", () => {
  const top = defaultFabTop(52, viewport, 300);
  assert.equal(top, clampFabTop(800 - 300 - 52, 52, viewport));
});

test("stored FAB position ignores invalid values", () => {
  assert.equal(parseStoredFabTop(null), null);
  assert.equal(parseStoredFabTop("nope"), null);
  assert.equal(parseStoredFabTop("180"), 180);
});

test("small pointer movement is a tap, larger movement is a drag", () => {
  assert.equal(isFabDrag(3), false);
  assert.equal(isFabDrag(-7), false);
  assert.equal(isFabDrag(8), true);
  assert.equal(isFabDrag(-12), true);
});
