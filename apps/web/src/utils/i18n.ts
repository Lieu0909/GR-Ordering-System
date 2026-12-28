import en from "@/i18n/en.json";
import zh from "@/i18n/zh.json";

export type Locale = "en" | "zh";

const dictionaries = { en, zh } as const;

export function getDictionary(locale: Locale = "zh") {
  return dictionaries[locale] ?? dictionaries.zh;
}

export function t(locale: Locale, path: string): string {
  const value = path.split(".").reduce<unknown>((current, key) => {
    if (current && typeof current === "object" && key in current) {
      return (current as Record<string, unknown>)[key];
    }
    return undefined;
  }, getDictionary(locale));

  return typeof value === "string" ? value : path;
}
