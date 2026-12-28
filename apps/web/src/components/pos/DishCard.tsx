"use client";

import { DishVisual } from "@/components/pos/DishVisual";
import { useApp } from "@/context/AppContext";
import type { MenuItem } from "@/types";
import { localizedName } from "@/utils/i18n";
import { formatMoney } from "@/utils/money";

export function DishCard({ item, onAdd }: { item: MenuItem; onAdd: (item: MenuItem) => void }) {
  const { locale } = useApp();
  const name = localizedName(locale, item);

  return (
    <article className="dish-card">
      <DishVisual image={item.image} label={name} />
      <div className="dish-meta">
        <h3>{name}</h3>
        <div className="dish-price-row">
          <strong>{formatMoney(item.price)}</strong>
          <button className="add-btn" type="button" onClick={() => onAdd(item)} aria-label={`Add ${name}`}>
            +
          </button>
        </div>
      </div>
    </article>
  );
}
