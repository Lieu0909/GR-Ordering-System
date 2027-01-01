import type { Locale, MenuCategory, MenuItem } from "@/types";
import { getDisplayName } from "@/utils/menu";

const PINYIN_LOCALE = "zh-Hans-u-co-pinyin";

function categoryCollator(locale: Locale) {
  return new Intl.Collator(locale === "zh" ? PINYIN_LOCALE : locale, {
    sensitivity: "base",
    numeric: true,
  });
}

export function sortCategoriesBySequence<
  T extends Pick<MenuCategory, "id" | "sort_order"> & {
    name?: string;
    name_en?: string;
    name_zh?: string;
  },
>(categories: readonly T[], locale: Locale): T[] {
  const collator = categoryCollator(locale);
  return [...categories].sort((left, right) => {
    const sequence = Number(left.sort_order ?? 0) - Number(right.sort_order ?? 0);
    if (sequence !== 0) return sequence;
    const nameOrder = collator.compare(getDisplayName(left, locale), getDisplayName(right, locale));
    if (nameOrder !== 0) return nameOrder;
    return left.id.localeCompare(right.id);
  });
}

export function parseCategorySequence(value: string): number | null {
  const raw = value.trim();
  if (!/^\d+$/.test(raw)) return null;
  return Number.parseInt(raw, 10);
}

export const parseMenuSequence = parseCategorySequence;

export function sortMenuItemsBySequence<
  T extends Pick<MenuItem, "id" | "sort_order"> & {
    name?: string;
    name_en?: string;
    name_zh?: string;
  },
>(items: readonly T[], locale: Locale): T[] {
  const collator = categoryCollator(locale);
  return [...items].sort((left, right) => {
    const sequence = Number(left.sort_order ?? 0) - Number(right.sort_order ?? 0);
    if (sequence !== 0) return sequence;
    const nameOrder = collator.compare(getDisplayName(left, locale), getDisplayName(right, locale));
    if (nameOrder !== 0) return nameOrder;
    return left.id.localeCompare(right.id);
  });
}

export function sortMenuItemsForListing(
  items: readonly MenuItem[],
  categories: readonly MenuCategory[],
  locale: Locale,
): MenuItem[] {
  const categoryOrder = new Map(sortCategoriesBySequence(categories, locale).map((category, index) => [category.id, index]));
  return [...items].sort((left, right) => {
    const leftCategory = categoryOrder.get(left.category_id) ?? Number.MAX_SAFE_INTEGER;
    const rightCategory = categoryOrder.get(right.category_id) ?? Number.MAX_SAFE_INTEGER;
    if (leftCategory !== rightCategory) return leftCategory - rightCategory;
    const sequence = Number(left.sort_order ?? 0) - Number(right.sort_order ?? 0);
    if (sequence !== 0) return sequence;
    const collator = categoryCollator(locale);
    const nameOrder = collator.compare(getDisplayName(left, locale), getDisplayName(right, locale));
    if (nameOrder !== 0) return nameOrder;
    return left.id.localeCompare(right.id);
  });
}

export type CategoryItemGroup = {
  category: MenuCategory | null;
  items: MenuItem[];
};

export function groupMenuItemsByCategorySequence(
  items: readonly MenuItem[],
  categories: readonly MenuCategory[],
  locale: Locale,
): CategoryItemGroup[] {
  const orderedCategories = sortCategoriesBySequence(categories, locale);
  const itemsByCategory = new Map<string, MenuItem[]>();
  const uncategorized: MenuItem[] = [];

  for (const item of items) {
    if (!item.category_id || !orderedCategories.some((category) => category.id === item.category_id)) {
      uncategorized.push(item);
      continue;
    }
    const current = itemsByCategory.get(item.category_id) ?? [];
    current.push(item);
    itemsByCategory.set(item.category_id, current);
  }

  const groups: CategoryItemGroup[] = [];
  for (const category of orderedCategories) {
    const grouped = itemsByCategory.get(category.id) ?? [];
    if (grouped.length === 0) continue;
    groups.push({
      category,
      items: sortMenuItemsBySequence(grouped, locale),
    });
  }
  if (uncategorized.length > 0) {
    groups.push({
      category: null,
      items: sortMenuItemsBySequence(uncategorized, locale),
    });
  }
  return groups;
}
