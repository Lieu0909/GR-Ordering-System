"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { DishVisual } from "@/components/pos/DishVisual";
import { useApp } from "@/context/AppContext";
import type { MenuOption, OrderItem } from "@/types";
import { getDisplayName, optionsForMenuItem } from "@/utils/menu";
import { formatMoney } from "@/utils/money";
import { itemNameWithWeight } from "@/utils/weight";

type Props = {
  item: OrderItem;
  options: MenuOption[];
  onQty: (quantity: number) => void;
  onRemove: () => void;
  onChange: (patch: Partial<OrderItem>) => void;
};

export function CartItem({ item, options, onQty, onRemove, onChange }: Props) {
  const { locale, translate, items } = useApp();
  const menuItem = items.find((entry) => entry.id === item.menu_item_id);
  const displayName = itemNameWithWeight(
    menuItem ? getDisplayName(menuItem, locale) : item.item_name,
    item.weight_kg,
    item.weight_unit,
    locale,
  );
  const itemOptions = optionsForMenuItem(menuItem, options);
  const [open, setOpen] = useState(false);
  const selectedLabels = item.selected_options.map((optionName) => {
    const option = options.find(
      (entry) => entry.name === optionName || entry.name_en === optionName || entry.name_zh === optionName,
    );
    return option ? getDisplayName(option, locale) : optionName;
  });
  const optionText = selectedLabels.length > 0 ? `- ${selectedLabels.join(", ")}` : "";

  return (
    <article className="cart-item">
      <div className="cart-item-picture">
        <DishVisual
          image={menuItem?.image || ""}
          imageUrl={menuItem?.image_url}
          label={displayName}
        />
      </div>
      <div className="cart-item-body">
        <div className="cart-item-top">
          <strong>{displayName}</strong>
          <button className="icon-btn danger" type="button" onClick={onRemove} aria-label={translate("pos.removeItem")}>
            <Trash2 size={16} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
        <div className="cart-item-bottom">
          <p>
            {formatMoney(item.unit_price)} * {item.quantity}
          </p>
          <div className="qty-ctrl">
            <button type="button" onClick={() => onQty(item.quantity - 1)} aria-label="-">
              −
            </button>
            <span>{item.quantity}</span>
            <button type="button" onClick={() => onQty(item.quantity + 1)} aria-label="+">
              +
            </button>
          </div>
        </div>
        <div className="cart-item-notes-row">
          <button className="cart-item-options" type="button" onClick={() => setOpen((value) => !value)}>
            {optionText || translate("pos.modifiers")}
          </button>
          <button className="cart-item-remarks" type="button" onClick={() => setOpen((value) => !value)}>
            {item.remarks.trim() || translate("pos.remarksAction")}
          </button>
        </div>
        {open ? (
          <div className="cart-notes">
            {itemOptions.length > 0 ? <p>{translate("pos.modifiers")}</p> : null}
            {itemOptions.length > 0 ? (
              <div className="chip-row">
                {itemOptions.map((option) => {
                  const selected = item.selected_options.includes(option.name);
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className={selected ? "is-active" : ""}
                      onClick={() =>
                        onChange({
                          selected_options: selected
                            ? item.selected_options.filter((name) => name !== option.name)
                            : [...item.selected_options, option.name],
                        })
                      }
                    >
                      {getDisplayName(option, locale)}
                    </button>
                  );
                })}
              </div>
            ) : null}
            <input
              value={item.remarks}
              placeholder={translate("pos.itemRemarks")}
              onChange={(event) => onChange({ remarks: event.target.value })}
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}
