import assert from "node:assert/strict";
import test from "node:test";
import { sortByAlphabetOrPinyin } from "../src/lib/sort.ts";

test("sorts English names alphabetically", () => {
  const items = [
    { name: "Wanton Mee" },
    { name: "Chicken" },
    { name: "Drinks" },
    { name: "Rice" },
  ];

  const sorted = sortByAlphabetOrPinyin(items, (item) => item.name, { locale: "en" });
  assert.deepEqual(
    sorted.map((item) => item.name),
    ["Chicken", "Drinks", "Rice", "Wanton Mee"],
  );
});

test("sorts Chinese names by Pinyin spelling", () => {
  const items = [
    { name: "油鸡" },
    { name: "白饭" },
    { name: "云吞面" },
    { name: "豉油鸡" },
    { name: "饭类" },
  ];

  const sorted = sortByAlphabetOrPinyin(items, (item) => item.name, { locale: "zh" });
  assert.deepEqual(
    sorted.map((item) => item.name),
    ["白饭", "豉油鸡", "饭类", "油鸡", "云吞面"],
  );
});

test("sorts mixed Chinese and English names with Pinyin collation", () => {
  const items = [
    { name: "油鸡" },
    { name: "Banana" },
    { name: "白饭" },
    { name: "Apple" },
    { name: "Chicken 2" },
    { name: "Chicken 10" },
  ];

  const sorted = sortByAlphabetOrPinyin(items, (item) => item.name);
  assert.deepEqual(
    sorted.map((item) => item.name),
    ["白饭", "油鸡", "Apple", "Banana", "Chicken 2", "Chicken 10"],
  );
});

test("does not mutate the original array", () => {
  const items = [{ name: "Rice" }, { name: "Chicken" }];
  const sorted = sortByAlphabetOrPinyin(items, (item) => item.name, { locale: "en" });
  assert.equal(items[0].name, "Rice");
  assert.equal(sorted[0].name, "Chicken");
});
