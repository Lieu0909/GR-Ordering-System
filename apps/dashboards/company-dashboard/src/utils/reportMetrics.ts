import { sortByAlphabetOrPinyin } from "@/lib/sort";
import type { Locale, MenuCategory, MenuItem, PreOrder } from "@/types";
import { sortCategoriesBySequence } from "@/utils/categorySequence";
import { getDisplayName } from "@/utils/menu";

export type QuantityMetric = {
  id: string;
  name: string;
  quantity: number;
};

export function aggregateMenuItemQuantities(
  orders: PreOrder[],
  items: MenuItem[],
  locale: Locale,
): QuantityMetric[] {
  const counts = new Map<string, QuantityMetric>();

  for (const order of orders) {
    for (const line of order.items) {
      const menuItem = items.find((item) => item.id === line.menu_item_id);
      const name = menuItem ? getDisplayName(menuItem, locale) : line.item_name;
      const id = line.menu_item_id || name;
      const current = counts.get(id);
      if (current) current.quantity += line.quantity;
      else counts.set(id, { id, name, quantity: line.quantity });
    }
  }

  return sortByAlphabetOrPinyin([...counts.values()], (entry) => entry.name, { locale });
}

export function aggregateCategoryQuantities(
  orders: PreOrder[],
  items: MenuItem[],
  categories: MenuCategory[],
  locale: Locale,
): QuantityMetric[] {
  const counts = new Map<string, QuantityMetric>();

  for (const order of orders) {
    for (const line of order.items) {
      const menuItem = items.find((item) => item.id === line.menu_item_id);
      const category = categories.find((entry) => entry.id === menuItem?.category_id);
      if (!category) continue;
      const current = counts.get(category.id);
      if (current) current.quantity += line.quantity;
      else counts.set(category.id, { id: category.id, name: getDisplayName(category, locale), quantity: line.quantity });
    }
  }

  const sequence = new Map(sortCategoriesBySequence(categories, locale).map((category, index) => [category.id, index]));
  return [...counts.values()].sort((left, right) => {
    const leftIndex = sequence.get(left.id) ?? Number.MAX_SAFE_INTEGER;
    const rightIndex = sequence.get(right.id) ?? Number.MAX_SAFE_INTEGER;
    if (leftIndex !== rightIndex) return leftIndex - rightIndex;
    return left.name.localeCompare(right.name);
  });
}
