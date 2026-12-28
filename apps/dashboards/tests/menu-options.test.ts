import assert from "node:assert/strict";
import test from "node:test";
import { SAMPLE_ITEMS, SAMPLE_OPTIONS } from "../src/data/sampleData.ts";
import { optionsForMenuItem } from "../src/utils/menu.ts";

test("returns only the optional requests assigned to a menu item", () => {
  const soyChicken = SAMPLE_ITEMS.find((item) => item.id === "item_soy");
  const options = optionsForMenuItem(soyChicken, SAMPLE_OPTIONS);
  assert.deepEqual(
    options.map((option) => option.name),
    SAMPLE_OPTIONS.map((option) => option.name),
  );
});

test("returns no optional requests when the item has an empty assignment", () => {
  const tea = SAMPLE_ITEMS.find((item) => item.id === "item_lemon");
  assert.deepEqual(optionsForMenuItem(tea, SAMPLE_OPTIONS), []);
});

test("falls back to active optional requests for legacy items without option_ids", () => {
  const options = optionsForMenuItem(
    { ...SAMPLE_ITEMS[0], option_ids: undefined },
    SAMPLE_OPTIONS,
  );
  assert.equal(options.length, SAMPLE_OPTIONS.length);
});

test("seeds Need Onion and No Onion defaults", () => {
  const names = SAMPLE_OPTIONS.map((option) => option.name);
  assert.ok(names.includes("Need Onion"));
  assert.ok(names.includes("No Onion"));
  assert.ok(names.includes("Less soy sauce"));
});
