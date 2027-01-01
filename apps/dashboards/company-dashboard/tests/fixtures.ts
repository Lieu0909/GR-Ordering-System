import type { MenuCategory, MenuItem, MenuOption, OrderItem, PreOrder } from "../src/types";
import { localDateAndTimeToUtcIso } from "../src/utils/date";
import { lineTotal, sumItems } from "../src/utils/money";

export const FIXTURE_CATEGORIES: MenuCategory[] = [
  { id: "1", name: "Chicken", name_en: "Chicken", name_zh: "油鸡", sort_order: 1, is_active: true },
  { id: "2", name: "Rice", name_en: "Rice", name_zh: "饭类", sort_order: 2, is_active: true },
];

export const FIXTURE_OPTIONS: MenuOption[] = [
  { id: "11", name: "Need Onion", name_en: "Need Onion", name_zh: "要葱", is_active: true },
  { id: "12", name: "No Onion", name_en: "No Onion", name_zh: "不要葱", is_active: true },
  { id: "13", name: "Less soy sauce", name_en: "Less soy sauce", name_zh: "少酱油", is_active: true },
];

export const FIXTURE_ITEMS: MenuItem[] = [
  {
    id: "21",
    category_id: "1",
    name: "Soy Sauce Chicken",
    name_en: "Soy Sauce Chicken",
    name_zh: "豉油鸡",
    description: "",
    description_zh: "",
    price: 12,
    image: "",
    image_url: "",
    option_ids: ["11", "12", "13"],
    sort_order: 1,
    is_active: true,
  },
  {
    id: "22",
    category_id: "2",
    name: "例汤",
    name_en: "",
    name_zh: "例汤",
    description: "",
    description_zh: "每日例汤。",
    price: 4,
    image: "",
    image_url: "",
    option_ids: [],
    sort_order: 1,
    is_active: true,
  },
];

function line(item: MenuItem, quantity: number, options: string[] = []): OrderItem {
  return {
    id: `line_${item.id}_${quantity}`,
    menu_item_id: item.id,
    item_name: item.name,
    item_name_en: item.name_en,
    item_name_zh: item.name_zh,
    quantity,
    unit_price: item.price,
    line_total: lineTotal(item.price, quantity),
    selected_options: options,
    remarks: "",
  };
}

export function fixtureOrders(): PreOrder[] {
  const soy = line(FIXTURE_ITEMS[0], 1, ["Less soy sauce"]);
  const soup = line(FIXTURE_ITEMS[1], 2);
  const items = [soy, soup];
  return [
    {
      id: "31",
      receipt_id: "O100000-20261229",
      pickup_at: localDateAndTimeToUtcIso("2026-12-29", "11:30"),
      sum_total: sumItems(items),
      user_pay: 20,
      change_amount: 4,
      payment_status: "PAID",
      status: "PRE_ORDER",
      remarks: "",
      items,
      created_at: "2026-12-29T00:00:00.000Z",
      updated_at: "2026-12-29T00:00:00.000Z",
    },
  ];
}
