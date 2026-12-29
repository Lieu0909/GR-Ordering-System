"use client";

import { DishVisual } from "@/components/pos/DishVisual";
import { useApp } from "@/context/AppContext";
import type { MenuItem } from "@/types";
import { getDisplayName } from "@/utils/menu";
import { formatMoney } from "@/utils/money";
import { itemNameWithWeight } from "@/utils/weight";

type Props = {
  item: MenuItem;
  quantity: number;
  onAdd: (item: MenuItem) => void;
  onQty: (item: MenuItem, quantity: number) => void;
};

export function DishCard({ item, quantity, onAdd, onQty }: Props) {
  const { locale, translate } = useApp();
  const name = itemNameWithWeight(getDisplayName(item, locale), item.weights_enabled ? item.weight_kg : null, item.weight_unit, locale);
  const description = locale === "zh" ? item.description_zh || item.description : item.description;
  const priceLabel = formatMoney(item.price);

  return (
    <article className="dish-card">
      <div className="dish-image">
        <DishVisual image={item.image} imageUrl={item.image_url} label={name} />
      </div>
      <div className="dish-meta">
        <h3>{name}</h3>
        <p>{description}</p>
        <div className="dish-price-row">
          <strong>{priceLabel}</strong>
          {quantity > 0 ? (
            <div className="qty-ctrl dish-stepper">
              <button type="button" onClick={() => onQty(item, quantity - 1)} aria-label={`Decrease ${name}`}>
                −
              </button>
              <span>{quantity}</span>
              <button type="button" onClick={() => onQty(item, quantity + 1)} aria-label={`Increase ${name}`}>
                +
              </button>
            </div>
          ) : (
            <button className="add-btn" type="button" onClick={() => onAdd(item)} aria-label={`Add ${name}`}>
              + {translate("pos.add")}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
