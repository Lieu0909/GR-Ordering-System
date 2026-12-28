"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import type { MenuOption, OrderItem } from "@/types";
import { localizedName } from "@/utils/i18n";
import { optionsForMenuItem } from "@/utils/menu";
import { formatMoney } from "@/utils/money";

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
  const displayName = menuItem ? localizedName(locale, menuItem) : item.item_name;
  const itemOptions = optionsForMenuItem(menuItem, options);
  const [open, setOpen] = useState(false);

  return (
    <article className="cart-item">
      <div className="cart-item-top">
        <div>
          <strong>{displayName}</strong>
          <p>
            {formatMoney(item.unit_price)} × {item.quantity} = {formatMoney(item.line_total)}
          </p>
        </div>
        <button className="icon-btn danger" type="button" onClick={onRemove} aria-label={translate("pos.removeItem")}>
          ⌫
        </button>
      </div>
      <div className="cart-item-bottom">
        <div className="qty-ctrl">
          <button type="button" onClick={() => onQty(item.quantity - 1)}>
            −
          </button>
          <span>{item.quantity}</span>
          <button type="button" onClick={() => onQty(item.quantity + 1)}>
            +
          </button>
        </div>
        <button className="text-btn" type="button" onClick={() => setOpen((value) => !value)}>
          {translate("pos.addNotes")}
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
                    {localizedName(locale, option)}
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
    </article>
  );
}
