import { STORAGE_KEYS } from "@/constants";
import {
  SAMPLE_CATEGORIES,
  SAMPLE_ITEMS,
  SAMPLE_OPTIONS,
  SAMPLE_RECEIPT_SEQ,
  SAMPLE_SETTINGS,
  createSampleOrders,
} from "@/data/sampleData";
import type { AppSettings, MenuCategory, MenuItem, MenuOption, PreOrder } from "@/types";
import { migrateStoredOrder, type PickupFields } from "@/utils/date";
import { hydrateMenuCategory, hydrateMenuItem, hydrateMenuOption } from "@/utils/menu";

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!canUseStorage()) return fallback;
  const raw = window.localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadSettings(): AppSettings {
  return { ...SAMPLE_SETTINGS, ...readJson<Partial<AppSettings>>(STORAGE_KEYS.settings, {}) };
}

export function saveSettings(settings: AppSettings) {
  writeJson(STORAGE_KEYS.settings, settings);
}

export function loadCategories(): MenuCategory[] {
  const stored = readJson<MenuCategory[] | null>(STORAGE_KEYS.categories, null);
  if (stored?.length) {
    const hydrated = stored.map(hydrateMenuCategory);
    writeJson(STORAGE_KEYS.categories, hydrated);
    return hydrated;
  }
  writeJson(STORAGE_KEYS.categories, SAMPLE_CATEGORIES);
  return SAMPLE_CATEGORIES;
}

export function saveCategories(categories: MenuCategory[]) {
  writeJson(STORAGE_KEYS.categories, categories);
}

export function loadItems(): MenuItem[] {
  const stored = readJson<MenuItem[] | null>(STORAGE_KEYS.items, null);
  const fallbackOptionIds = loadOptions()
    .filter((option) => option.is_active)
    .map((option) => option.id);
  if (stored?.length) {
    const hydrated = stored.map((item) => {
      const sample = SAMPLE_ITEMS.find((entry) => entry.id === item.id);
      return hydrateMenuItem(
        {
          ...item,
          description: item.description || sample?.description || item.name,
          description_zh: item.description_zh || sample?.description_zh || item.name_zh,
          image: item.image || sample?.image || "soy-chicken",
          image_url: item.image_url || sample?.image_url || "",
          option_ids: item.option_ids ?? sample?.option_ids,
        },
        fallbackOptionIds,
      );
    });
    const missing = SAMPLE_ITEMS.filter((sample) => !hydrated.some((item) => item.id === sample.id));
    const next = missing.length ? [...hydrated, ...missing] : hydrated;
    writeJson(STORAGE_KEYS.items, next);
    return next;
  }
  writeJson(STORAGE_KEYS.items, SAMPLE_ITEMS);
  return SAMPLE_ITEMS;
}

export function saveItems(items: MenuItem[]) {
  writeJson(STORAGE_KEYS.items, items);
}

export function loadOptions(): MenuOption[] {
  const stored = readJson<MenuOption[] | null>(STORAGE_KEYS.options, null);
  if (stored?.length) {
    const hydrated = stored.map(hydrateMenuOption);
    const missing = SAMPLE_OPTIONS.filter(
      (sample) => !hydrated.some((option) => option.id === sample.id || englishOptionName(option) === sample.name),
    );
    const next = [...hydrated, ...missing];
    writeJson(STORAGE_KEYS.options, next);
    return next;
  }
  writeJson(STORAGE_KEYS.options, SAMPLE_OPTIONS);
  return SAMPLE_OPTIONS;
}

function englishOptionName(option: MenuOption): string {
  return option.name_en?.trim() || option.name.trim();
}

export function saveOptions(options: MenuOption[]) {
  writeJson(STORAGE_KEYS.options, options);
}

function migrateOrders(orders: Array<PreOrder | (PickupFields & Partial<PreOrder>)>): PreOrder[] {
  return orders.map((order) => migrateStoredOrder(order) as PreOrder);
}

function ordersNeedPickupMigration(orders: Array<PickupFields & Partial<PreOrder>>) {
  return orders.some((order) => !order.pickup_at || "pickup_date" in order || "pickup_time" in order);
}

export function loadOrders(): PreOrder[] {
  const stored = readJson<Array<PreOrder | (PickupFields & Partial<PreOrder>)> | null>(STORAGE_KEYS.orders, null);
  const seeded = createSampleOrders();
  if (stored?.length) {
    const migrated = migrateOrders(stored);
    const missing = seeded.filter((order) => !migrated.some((entry) => entry.id === order.id));
    const merged = missing.length ? [...missing, ...migrated] : migrated;
    if (missing.length > 0 || ordersNeedPickupMigration(stored)) {
      writeJson(STORAGE_KEYS.orders, merged);
    }
    return merged;
  }
  writeJson(STORAGE_KEYS.orders, seeded);
  return seeded;
}

export function saveOrders(orders: PreOrder[]) {
  writeJson(STORAGE_KEYS.orders, orders);
}

export function loadReceiptSeq(): number {
  const stored = readJson<number | null>(STORAGE_KEYS.receiptSeq, null);
  if (stored && stored >= SAMPLE_RECEIPT_SEQ) return stored;
  writeJson(STORAGE_KEYS.receiptSeq, SAMPLE_RECEIPT_SEQ);
  return SAMPLE_RECEIPT_SEQ;
}

export function saveReceiptSeq(value: number) {
  writeJson(STORAGE_KEYS.receiptSeq, value);
}

export function parseSidebarCollapsed(raw: string | null): boolean {
  return raw === "1" || raw === "true";
}

export function loadSidebarCollapsed(): boolean {
  if (!canUseStorage()) return false;
  return parseSidebarCollapsed(window.localStorage.getItem(STORAGE_KEYS.sidebarCollapsed));
}

export function saveSidebarCollapsed(collapsed: boolean) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEYS.sidebarCollapsed, collapsed ? "1" : "0");
}
