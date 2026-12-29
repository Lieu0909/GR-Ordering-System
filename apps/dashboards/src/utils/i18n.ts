import en from "@/i18n/en.json";
import zh from "@/i18n/zh.json";
import type { Locale } from "@/types";
import { getDisplayName } from "@/utils/menu";

export type { Locale };

const dictionaries = { en, zh } as const;

export function getDictionary(locale: Locale = "zh") {
  return dictionaries[locale] ?? dictionaries.zh;
}

export function t(locale: Locale, path: string, vars?: Record<string, string | number>): string {
  const value = path.split(".").reduce<unknown>((current, key) => {
    if (current && typeof current === "object" && key in current) {
      return (current as Record<string, unknown>)[key];
    }
    return undefined;
  }, getDictionary(locale));

  const text = typeof value === "string" ? value : path;
  if (!vars) return text;
  return Object.entries(vars).reduce(
    (result, [key, replacement]) => result.replaceAll(`{${key}}`, String(replacement)),
    text,
  );
}

export function localizedName(
  locale: Locale,
  item: { name?: string; name_en?: string; name_zh?: string },
): string {
  return getDisplayName(item, locale);
}

export { getDisplayName };
