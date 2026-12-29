import assert from "node:assert/strict";
import test from "node:test";
import { FIXTURE_ITEMS, FIXTURE_OPTIONS } from "./fixtures.ts";
import { optionsForMenuItem } from "../src/utils/menu.ts";

test("returns only the optional requests assigned to a menu item", () => {
  const soyChicken = FIXTURE_ITEMS.find((item) => item.id === "21");
  const options = optionsForMenuItem(soyChicken, FIXTURE_OPTIONS);
  assert.deepEqual(
    options.map((option) => option.name),
    FIXTURE_OPTIONS.map((option) => option.name),
  );
});

test("returns no optional requests when the item has an empty assignment", () => {
  const soup = FIXTURE_ITEMS.find((item) => item.id === "22");
  assert.deepEqual(optionsForMenuItem(soup, FIXTURE_OPTIONS), []);
});

test("falls back to active optional requests for legacy items without option_ids", () => {
  const options = optionsForMenuItem(
    { ...FIXTURE_ITEMS[0], option_ids: undefined },
    FIXTURE_OPTIONS,
  );
  assert.equal(options.length, FIXTURE_OPTIONS.length);
});
