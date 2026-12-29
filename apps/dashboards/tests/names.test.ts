import assert from "node:assert/strict";
import test from "node:test";
import { SAMPLE_ITEMS } from "../src/data/sampleData.ts";
import { sortByAlphabetOrPinyin } from "../src/lib/sort.ts";
import { getDisplayName, hasAtLeastOneName, hydrateMenuItem } from "../src/utils/menu.ts";

test("requires at least one bilingual name", () => {
  assert.equal(hasAtLeastOneName("Chicken", ""), true);
  assert.equal(hasAtLeastOneName("", "油鸡"), true);
  assert.equal(hasAtLeastOneName("Chicken", "油鸡"), true);
  assert.equal(hasAtLeastOneName("  ", ""), false);
  assert.equal(hasAtLeastOneName("", "   "), false);
});

test("getDisplayName prefers the current language and falls back to the other name", () => {
  const both = { name: "Soy Sauce Chicken", name_en: "Soy Sauce Chicken", name_zh: "豉油鸡" };
  const chineseOnly = { name: "例汤", name_en: "", name_zh: "例汤" };
  const englishOnly = { name: "House Special", name_en: "House Special", name_zh: "" };

  assert.equal(getDisplayName(both, "en"), "Soy Sauce Chicken");
  assert.equal(getDisplayName(both, "zh"), "豉油鸡");
  assert.equal(getDisplayName(chineseOnly, "en"), "例汤");
  assert.equal(getDisplayName(chineseOnly, "zh"), "例汤");
  assert.equal(getDisplayName(englishOnly, "zh"), "House Special");
  assert.equal(getDisplayName(englishOnly, "en"), "House Special");
});

test("seed data includes a Chinese-only menu item", () => {
  const soup = SAMPLE_ITEMS.find((item) => item.id === "item_daily_soup");
  assert.ok(soup);
  assert.equal(soup?.name_en, "");
  assert.equal(soup?.name_zh, "例汤");
  assert.equal(getDisplayName(soup!, "en"), "例汤");
});

test("hydrate keeps a blank optional name instead of copying the other language", () => {
  const hydrated = hydrateMenuItem({
    id: "item_daily_soup",
    category_id: "cat_rice",
    name: "例汤",
    name_en: "",
    name_zh: "例汤",
    description: "",
    description_zh: "每日例汤。",
    price: 4,
    image: "steamed-rice",
    is_active: true,
  });
  assert.equal(hydrated.name_en, "");
  assert.equal(hydrated.name_zh, "例汤");
  assert.equal(hydrated.name, "例汤");
});

test("sorts display names so Chinese-only items still order correctly in English", () => {
  const items = [
    { name: "Rice", name_en: "Rice", name_zh: "饭" },
    { name: "例汤", name_en: "", name_zh: "例汤" },
    { name: "Chicken", name_en: "Chicken", name_zh: "鸡" },
  ];
  const sorted = sortByAlphabetOrPinyin(items, (item) => getDisplayName(item, "en"), { locale: "en" });
  assert.deepEqual(
    sorted.map((item) => getDisplayName(item, "en")),
    ["Chicken", "Rice", "例汤"],
  );
});
