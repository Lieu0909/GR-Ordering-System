import type { Locale, MenuCategory, MenuItem, MenuOption } from "@/types";
import { isUploadedImage } from "@/utils/image";

export function englishName(item: { name?: string; name_en?: string }): string {
  return item.name_en?.trim() || item.name?.trim() || "";
}

export function chineseName(item: { name_zh?: string; name?: string; name_en?: string }): string {
  return item.name_zh?.trim() || englishName(item);
}

export function localizedMenuName(
  locale: Locale,
  item: { name?: string; name_en?: string; name_zh?: string },
): string {
  return locale === "zh" ? chineseName(item) : englishName(item);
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
    name: nameEn,
    name_en: nameEn,
    name_zh: nameZh,
    image: item.image || "soy-chicken",
    image_url: imageUrl,
    option_ids: item.option_ids ?? fallbackOptionIds,
  };
}

export function hydrateMenuOption(option: MenuOption): MenuOption {
  const nameEn = englishName(option);
  const nameZh = chineseName(option);
  return {
    ...option,
    name: nameEn,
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
    name: nameEn,
    name_en: nameEn,
    name_zh: nameZh,
  };
}
