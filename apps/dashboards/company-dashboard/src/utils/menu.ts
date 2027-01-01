import type { Locale, MenuCategory, MenuItem, MenuOption } from "@/types";
import { isUploadedImage } from "@/utils/image";

export type NamedEntity = {
  name?: string;
  name_en?: string;
  name_zh?: string;
};

export function englishName(item: NamedEntity): string {
  if (item.name_en !== undefined) return item.name_en.trim();
  return item.name?.trim() || "";
}

export function chineseName(item: NamedEntity): string {
  return item.name_zh?.trim() || "";
}

export function hasAtLeastOneName(nameEn: string, nameZh: string): boolean {
  return Boolean(nameEn.trim() || nameZh.trim());
}

export function getDisplayName(entity: NamedEntity, language: Locale): string {
  const english = englishName(entity);
  const chinese = chineseName(entity);
  const legacy = entity.name?.trim() || "";
  if (language === "zh") return chinese || english || legacy;
  return english || chinese || legacy;
}

export function localizedMenuName(locale: Locale, item: NamedEntity): string {
  return getDisplayName(item, locale);
}

export function menuItemImageSrc(item: Pick<MenuItem, "image" | "image_url">): string {
  if (isUploadedImage(item.image_url)) return item.image_url ?? "";
  if (isUploadedImage(item.image)) return item.image;
  return "";
}

export function hydrateMenuItem(item: MenuItem, fallbackOptionIds: string[] = []): MenuItem {
  const nameEn = englishName(item);
  const nameZh = chineseName(item);
  const imageUrl = item.image_url || (isUploadedImage(item.image) ? item.image : "");
  return {
    ...item,
    name: nameEn || nameZh || item.name?.trim() || "",
    name_en: nameEn,
    name_zh: nameZh,
    image: item.image || "soy-chicken",
    image_url: imageUrl,
    option_ids: item.option_ids ?? fallbackOptionIds,
    weights_enabled: Boolean(item.weights_enabled),
    weight_kg:
      item.weights_enabled && item.weight_kg !== null && item.weight_kg !== undefined
        ? Number(item.weight_kg)
        : null,
    weight_unit: item.weights_enabled ? (item.weight_unit === "只" ? "只" : "kg") : null,
    sort_order: Number(item.sort_order ?? 0),
  };
}

export function hydrateMenuOption(option: MenuOption): MenuOption {
  const nameEn = englishName(option);
  const nameZh = chineseName(option);
  return {
    ...option,
    name: nameEn || nameZh || option.name?.trim() || "",
    name_en: nameEn,
    name_zh: nameZh,
  };
}

export function optionsForMenuItem(item: MenuItem | undefined, options: MenuOption[]): MenuOption[] {
  const active = options.filter((option) => option.is_active);
  if (!item?.option_ids) return active;
  const allowed = new Set(item.option_ids);
  return active.filter((option) => allowed.has(option.id));
}

export function hydrateMenuCategory(category: MenuCategory): MenuCategory {
  const nameEn = englishName(category);
  const nameZh = chineseName(category);
  return {
    ...category,
    name: nameEn || nameZh || category.name?.trim() || "",
    name_en: nameEn,
    name_zh: nameZh,
    sort_order: Number(category.sort_order ?? 0),
  };
}
