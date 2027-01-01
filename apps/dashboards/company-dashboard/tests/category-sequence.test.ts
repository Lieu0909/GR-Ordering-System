import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import {
  groupMenuItemsByCategorySequence,
  parseCategorySequence,
  sortCategoriesBySequence,
  sortMenuItemsBySequence,
} from "../src/utils/categorySequence.ts";
import { t } from "../src/utils/i18n.ts";
import type { MenuCategory, MenuItem } from "../src/types/index.ts";

const categories: MenuCategory[] = [
  { id: "c-rice", name: "Rice", name_en: "Rice", name_zh: "饭类", sort_order: 2, is_active: true },
  { id: "c-chicken", name: "Chicken", name_en: "Chicken", name_zh: "油鸡", sort_order: 1, is_active: true },
  { id: "c-drinks", name: "Drinks", name_en: "Drinks", name_zh: "饮料", sort_order: 2, is_active: true },
];

const items: MenuItem[] = [
  {
    id: "i-rice",
    category_id: "c-rice",
    name: "White Rice",
    name_en: "White Rice",
    name_zh: "白饭",
    description: "",
    description_zh: "",
    price: 2,
    image: "",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "i-chicken",
    category_id: "c-chicken",
    name: "Soy Chicken",
    name_en: "Soy Chicken",
    name_zh: "豉油鸡",
    description: "",
    description_zh: "",
    price: 18,
    image: "",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "i-tea",
    category_id: "c-drinks",
    name: "Tea",
    name_en: "Tea",
    name_zh: "茶",
    description: "",
    description_zh: "",
    price: 3,
    image: "",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "i-wings",
    category_id: "c-chicken",
    name: "Wings",
    name_en: "Wings",
    name_zh: "鸡翅",
    description: "",
    description_zh: "",
    price: 10,
    image: "",
    sort_order: 1,
    is_active: true,
  },
];

test("sorts categories by sequence, then name, then id", () => {
  const sorted = sortCategoriesBySequence(categories, "en");
  assert.deepEqual(
    sorted.map((category) => category.id),
    ["c-chicken", "c-drinks", "c-rice"],
  );
});

test("groups Pre-Order dishes under categories in sequence order", () => {
  const groups = groupMenuItemsByCategorySequence(items, categories, "en");
  assert.deepEqual(
    groups.map((group) => group.category?.id),
    ["c-chicken", "c-drinks", "c-rice"],
  );
  assert.deepEqual(
    groups.map((group) => group.items.map((item) => item.id)),
    [["i-wings", "i-chicken"], ["i-tea"], ["i-rice"]],
  );
});

test("sorts items within a category by item sequence, then name, then id", () => {
  const sorted = sortMenuItemsBySequence(
    items.filter((item) => item.category_id === "c-chicken"),
    "en",
  );
  assert.deepEqual(
    sorted.map((item) => item.id),
    ["i-wings", "i-chicken"],
  );
});

test("parses only non-negative integer sequence values", () => {
  assert.equal(parseCategorySequence("0"), 0);
  assert.equal(parseCategorySequence("12"), 12);
  assert.equal(parseCategorySequence("-1"), null);
  assert.equal(parseCategorySequence("1.5"), null);
  assert.equal(parseCategorySequence("abc"), null);
});

test("sequence labels exist in English and Chinese", () => {
  assert.equal(t("en", "menu.sequence"), "Sequence");
  assert.equal(t("zh", "menu.sequence"), "顺序");
  assert.equal(t("en", "menu.moveCategoryUp"), "Move category up");
  assert.equal(t("zh", "menu.moveCategoryDown"), "下移分类");
  assert.equal(t("en", "menu.moveItemUp"), "Move item up");
  assert.equal(t("zh", "menu.moveItemDown"), "下移菜品");
});

test("Order Form and Categories modal use sequence order", async () => {
  const orderForm = await readFile(resolve("src/components/pos/OrderFormPage.tsx"), "utf8");
  const categoriesModal = await readFile(resolve("src/components/menu/CategoriesModal.tsx"), "utf8");
  const menuSetup = await readFile(resolve("src/components/menu/MenuSetupPage.tsx"), "utf8");
  const appContext = await readFile(resolve("src/context/AppContext.tsx"), "utf8");
  assert.match(orderForm, /groupMenuItemsByCategorySequence/);
  assert.match(orderForm, /dish-category-group/);
  assert.match(categoriesModal, /menu.sequence/);
  assert.match(categoriesModal, /onReorder/);
  assert.match(menuSetup, /menu.sequence/);
  assert.match(menuSetup, /reorderMenuItems/);
  assert.match(menuSetup, /moveItemUp/);
  assert.match(appContext, /sortCategoriesBySequence/);
  assert.doesNotMatch(appContext, /sortByAlphabetOrPinyin/);
});
