export type SortByAlphabetOrPinyinOptions = {
  locale?: string;
};

const PINYIN_LOCALE = "zh-Hans-u-co-pinyin";

function resolveCollatorLocale(locale?: string): string {
  if (!locale) return PINYIN_LOCALE;
  const normalized = locale.toLowerCase();
  if (normalized === "zh" || normalized.startsWith("zh-") || normalized.includes("pinyin")) {
    return PINYIN_LOCALE;
  }
  return locale;
}

export function sortByAlphabetOrPinyin<T>(
  items: readonly T[],
  getLabel: (item: T) => string,
  options: SortByAlphabetOrPinyinOptions = {},
): T[] {
  const collator = new Intl.Collator(resolveCollatorLocale(options.locale), {
    sensitivity: "base",
    numeric: true,
  });

  return [...items].sort((left, right) => {
    const leftLabel = getLabel(left)?.trim() ?? "";
    const rightLabel = getLabel(right)?.trim() ?? "";
    return collator.compare(leftLabel, rightLabel);
  });
}
