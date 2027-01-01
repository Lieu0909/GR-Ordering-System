import { deleteJson, getJson, sendJson } from "@/api/http";
import type { MenuCategory, MenuItem, MenuOption } from "@/types";
import { hydrateMenuCategory, hydrateMenuItem, hydrateMenuOption } from "@/utils/menu";

export type MenuPayload = {
  categories: MenuCategory[];
  items: MenuItem[];
  options: MenuOption[];
};

function asStringId<T extends { id: string | number }>(row: T): T & { id: string } {
  return { ...row, id: String(row.id) };
}

export async function listMenu(): Promise<MenuPayload> {
  const live = await getJson<MenuPayload>("/menu");
  return {
    categories: live.categories.map((category) => hydrateMenuCategory(asStringId(category))),
    items: live.items.map((item) =>
      hydrateMenuItem({
        ...asStringId(item),
        category_id: String(item.category_id),
        option_ids: (item.option_ids ?? []).map(String),
        price: Number(item.price),
        weights_enabled: Boolean(item.weights_enabled),
        weight_kg:
          item.weight_kg === null || item.weight_kg === undefined ? null : Number(item.weight_kg),
        weight_unit: item.weight_unit === "只" ? "只" : item.weights_enabled ? "kg" : null,
      }),
    ),
    options: live.options.map((option) => hydrateMenuOption(asStringId(option))),
  };
}

export async function createCategory(input: Omit<MenuCategory, "id" | "sort_order"> & { sort_order?: number }) {
  return hydrateMenuCategory(asStringId(await sendJson<MenuCategory>("/menu/categories", "post", input)));
}

export async function updateCategory(id: string, input: Partial<MenuCategory>) {
  return hydrateMenuCategory(asStringId(await sendJson<MenuCategory>(`/menu/categories/${id}`, "put", input)));
}

export async function deleteCategory(id: string) {
  return deleteJson<{ ok: boolean }>(`/menu/categories/${id}`);
}

export async function reorderCategories(ids: string[]) {
  const result = await sendJson<{ categories: MenuCategory[] }>("/menu/categories/reorder", "put", { ids });
  return result.categories.map((category) => hydrateMenuCategory(asStringId(category)));
}

export async function createMenu(input: Omit<MenuItem, "id" | "sort_order"> & { sort_order?: number }) {
  const created = await sendJson<MenuItem>("/menu/items", "post", input);
  return hydrateMenuItem({ ...asStringId(created), category_id: String(created.category_id), price: Number(created.price) });
}

export async function updateMenu(id: string, input: Partial<MenuItem>) {
  const updated = await sendJson<MenuItem>(`/menu/items/${id}`, "put", input);
  return hydrateMenuItem({ ...asStringId(updated), category_id: String(updated.category_id), price: Number(updated.price) });
}

export async function reorderMenuItems(categoryId: string, ids: string[]) {
  const result = await sendJson<{ items: MenuItem[] }>("/menu/items/reorder", "put", { category_id: categoryId, ids });
  return result.items.map((item) =>
    hydrateMenuItem({
      ...asStringId(item),
      category_id: String(item.category_id),
      price: Number(item.price),
    }),
  );
}

export async function deleteMenu(id: string) {
  return deleteJson<{ ok: boolean }>(`/menu/items/${id}`);
}

export async function createOption(input: Omit<MenuOption, "id">) {
  return hydrateMenuOption(asStringId(await sendJson<MenuOption>("/menu/options", "post", input)));
}

export async function updateOption(id: string, input: Partial<MenuOption>) {
  return hydrateMenuOption(asStringId(await sendJson<MenuOption>(`/menu/options/${id}`, "put", input)));
}

export async function deleteOption(id: string) {
  return deleteJson<{ ok: boolean }>(`/menu/options/${id}`);
}
