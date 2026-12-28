import { deleteJson, getJson, sendJson, tryLive } from "@/api/http";
import {
  loadCategories,
  loadItems,
  loadOptions,
  saveCategories,
  saveItems,
  saveOptions,
} from "@/data/localStore";
import type { MenuCategory, MenuItem, MenuOption } from "@/types";
import { createId } from "@/utils/id";

export async function listMenu() {
  const live = await tryLive(() =>
    getJson<{ categories: MenuCategory[]; items: MenuItem[]; options: MenuOption[] }>("/menu"),
  );
  if (live) return live;
  return {
    categories: loadCategories(),
    items: loadItems(),
    options: loadOptions(),
  };
}

export async function createCategory(input: Omit<MenuCategory, "id">) {
  const live = await tryLive(() => sendJson<MenuCategory>("/menu/categories", "post", input));
  if (live) return live;
  const category = { ...input, id: createId("cat") };
  saveCategories([...loadCategories(), category]);
  return category;
}

export async function updateCategory(id: string, input: Partial<MenuCategory>) {
  const live = await tryLive(() => sendJson<MenuCategory>(`/menu/categories/${id}`, "put", input));
  if (live) return live;
  const next = loadCategories().map((category) => (category.id === id ? { ...category, ...input } : category));
  saveCategories(next);
  return next.find((category) => category.id === id)!;
}

export async function deleteCategory(id: string) {
  const live = await tryLive(() => deleteJson<{ ok: boolean }>(`/menu/categories/${id}`));
  if (live) return live;
  saveCategories(loadCategories().filter((category) => category.id !== id));
  saveItems(loadItems().filter((item) => item.category_id !== id));
  return { ok: true };
}

export async function createMenu(input: Omit<MenuItem, "id">) {
  const live = await tryLive(() => sendJson<MenuItem>("/menu/items", "post", input));
  if (live) return live;
  const item = { ...input, id: createId("item") };
  saveItems([...loadItems(), item]);
  return item;
}

export async function updateMenu(id: string, input: Partial<MenuItem>) {
  const live = await tryLive(() => sendJson<MenuItem>(`/menu/items/${id}`, "put", input));
  if (live) return live;
  const next = loadItems().map((item) => (item.id === id ? { ...item, ...input } : item));
  saveItems(next);
  return next.find((item) => item.id === id)!;
}

export async function deleteMenu(id: string) {
  const live = await tryLive(() => deleteJson<{ ok: boolean }>(`/menu/items/${id}`));
  if (live) return live;
  saveItems(loadItems().filter((item) => item.id !== id));
  return { ok: true };
}

export async function createOption(input: Omit<MenuOption, "id">) {
  const live = await tryLive(() => sendJson<MenuOption>("/menu/options", "post", input));
  if (live) return live;
  const option = { ...input, id: createId("opt") };
  saveOptions([...loadOptions(), option]);
  return option;
}

export async function updateOption(id: string, input: Partial<MenuOption>) {
  const live = await tryLive(() => sendJson<MenuOption>(`/menu/options/${id}`, "put", input));
  if (live) return live;
  const next = loadOptions().map((option) => (option.id === id ? { ...option, ...input } : option));
  saveOptions(next);
  return next.find((option) => option.id === id)!;
}

export async function deleteOption(id: string) {
  const live = await tryLive(() => deleteJson<{ ok: boolean }>(`/menu/options/${id}`));
  if (live) return live;
  saveOptions(loadOptions().filter((option) => option.id !== id));
  saveItems(
    loadItems().map((item) => ({
      ...item,
      option_ids: (item.option_ids ?? []).filter((optionId) => optionId !== id),
    })),
  );
  return { ok: true };
}
