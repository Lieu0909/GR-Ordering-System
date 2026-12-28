"use client";

import { useApp } from "@/context/AppContext";
import type { MenuCategory } from "@/types";
import { localizedName } from "@/utils/i18n";

type Props = {
  categories: MenuCategory[];
  activeId: string;
  onChange: (id: string) => void;
};

export function CategoryPills({ categories, activeId, onChange }: Props) {
  const { locale, translate } = useApp();

  return (
    <div className="category-pills">
      <button className={activeId === "all" ? "is-active" : ""} type="button" onClick={() => onChange("all")}>
        {translate("pos.showAll")}
      </button>
      {categories
        .filter((category) => category.is_active)
        .map((category) => (
          <button
            key={category.id}
            className={activeId === category.id ? "is-active" : ""}
            type="button"
            onClick={() => onChange(category.id)}
          >
            {localizedName(locale, category)}
          </button>
        ))}
    </div>
  );
}
