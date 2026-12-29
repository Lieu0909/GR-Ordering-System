import type { AppSettings, MenuCategory, MenuItem, MenuOption, OrderItem, PreOrder } from "@/types";
import { DEFAULT_SETTINGS } from "@/constants";
import { localDateAndTimeToUtcIso, todayIso } from "@/utils/date";
import { lineTotal, sumItems } from "@/utils/money";
import { formatReceiptId } from "@/utils/receipt";

export const SAMPLE_SETTINGS: AppSettings = { ...DEFAULT_SETTINGS };

export const SAMPLE_CATEGORIES: MenuCategory[] = [
  { id: "cat_chicken", name: "Chicken", name_en: "Chicken", name_zh: "油鸡", sort_order: 1, is_active: true },
  { id: "cat_wanton", name: "Wanton Mee", name_en: "Wanton Mee", name_zh: "云吞面", sort_order: 2, is_active: true },
  { id: "cat_rice", name: "Rice", name_en: "Rice", name_zh: "饭类", sort_order: 3, is_active: true },
  { id: "cat_drinks", name: "Drinks", name_en: "Drinks", name_zh: "饮料", sort_order: 4, is_active: true },
];

export const SAMPLE_OPTIONS: MenuOption[] = [
  { id: "opt_need_onion", name: "Need Onion", name_en: "Need Onion", name_zh: "要葱", is_active: true },
  { id: "opt_onion", name: "No Onion", name_en: "No Onion", name_zh: "不要葱", is_active: true },
  { id: "opt_soy", name: "Less soy sauce", name_en: "Less soy sauce", name_zh: "少酱油", is_active: true },
  { id: "opt_chili", name: "Extra chili", name_en: "Extra chili", name_zh: "加辣", is_active: true },
  { id: "opt_spring", name: "No spring onion", name_en: "No spring onion", name_zh: "不要葱花", is_active: true },
];

const SAMPLE_OPTION_IDS = SAMPLE_OPTIONS.map((option) => option.id);

export const SAMPLE_ITEMS: MenuItem[] = [
  { id: "item_soy", category_id: "cat_chicken", name: "Soy Sauce Chicken", name_en: "Soy Sauce Chicken", name_zh: "豉油鸡", description: "Signature soy-sauce chicken, sliced to order.", description_zh: "招牌豉油鸡，即切即卖。", price: 12, image: "soy-chicken", image_url: "", option_ids: SAMPLE_OPTION_IDS, is_active: true },
  { id: "item_white", category_id: "cat_chicken", name: "White Cut Chicken", name_en: "White Cut Chicken", name_zh: "白切鸡", description: "Tender white-cut chicken with ginger sauce.", description_zh: "嫩滑白切鸡，配姜蓉。", price: 12, image: "white-chicken", image_url: "", option_ids: SAMPLE_OPTION_IDS, is_active: true },
  { id: "item_roast", category_id: "cat_chicken", name: "Roasted Chicken Quarter", name_en: "Roasted Chicken Quarter", name_zh: "烧鸡腿", description: "Crisp roasted quarter with savoury glaze.", description_zh: "皮脆烧鸡腿，酱香入味。", price: 9.5, image: "roast-chicken", image_url: "", option_ids: SAMPLE_OPTION_IDS, is_active: true },
  { id: "item_wing", category_id: "cat_chicken", name: "Soy Sauce Chicken Wing", name_en: "Soy Sauce Chicken Wing", name_zh: "豉油鸡翅", description: "Wings braised in the house soy sauce.", description_zh: "自家豉油浸鸡翅。", price: 8, image: "chicken-wing", image_url: "", option_ids: SAMPLE_OPTION_IDS, is_active: true },
  { id: "item_feet", category_id: "cat_chicken", name: "Chicken Feet", name_en: "Chicken Feet", name_zh: "凤爪", description: "Soft chicken feet in savoury sauce.", description_zh: "软滑凤爪，酱汁浓郁。", price: 6.5, image: "chicken-feet", image_url: "", option_ids: SAMPLE_OPTION_IDS, is_active: true },
  { id: "item_dry", category_id: "cat_wanton", name: "Wanton Mee (Dry)", name_en: "Wanton Mee (Dry)", name_zh: "干捞云吞面", description: "Springy dry noodles with wantons.", description_zh: "弹牙干捞面，配云吞。", price: 8.5, image: "wanton-dry", image_url: "", option_ids: SAMPLE_OPTION_IDS, is_active: true },
  { id: "item_soup", category_id: "cat_wanton", name: "Wanton Mee (Soup)", name_en: "Wanton Mee (Soup)", name_zh: "汤云吞面", description: "Wanton noodles in clear broth.", description_zh: "清汤云吞面。", price: 8.5, image: "wanton-soup", image_url: "", option_ids: SAMPLE_OPTION_IDS, is_active: true },
  { id: "item_wanton_soup", category_id: "cat_wanton", name: "Wanton Soup", name_en: "Wanton Soup", name_zh: "云吞汤", description: "Handmade wantons in hot broth.", description_zh: "手工云吞配热汤。", price: 7, image: "wanton-bowl", image_url: "", option_ids: SAMPLE_OPTION_IDS, is_active: true },
  { id: "item_chicken_rice", category_id: "cat_rice", name: "Chicken Rice", name_en: "Chicken Rice", name_zh: "鸡饭", description: "Fragrant chicken rice with sauce.", description_zh: "香鸡饭，配酱汁。", price: 7.5, image: "chicken-rice", image_url: "", option_ids: SAMPLE_OPTION_IDS, is_active: true },
  { id: "item_steam_rice", category_id: "cat_rice", name: "Steamed Rice", name_en: "Steamed Rice", name_zh: "白饭", description: "Steamed white rice.", description_zh: "热腾腾白饭。", price: 2, image: "steamed-rice", image_url: "", option_ids: SAMPLE_OPTION_IDS, is_active: true },
  { id: "item_soy_rice", category_id: "cat_rice", name: "Soy Sauce Chicken Rice", name_en: "Soy Sauce Chicken Rice", name_zh: "豉油鸡饭", description: "Soy sauce chicken over rice.", description_zh: "豉油鸡配饭。", price: 9, image: "soy-rice", image_url: "", option_ids: SAMPLE_OPTION_IDS, is_active: true },
  { id: "item_lemon", category_id: "cat_drinks", name: "Iced Lemon Tea", name_en: "Iced Lemon Tea", name_zh: "冻柠茶", description: "Iced tea with fresh lemon.", description_zh: "冻柠茶，清爽解渴。", price: 3, image: "lemon-tea", image_url: "", option_ids: [], is_active: true },
  { id: "item_hot_tea", category_id: "cat_drinks", name: "Hot Chinese Tea", name_en: "Hot Chinese Tea", name_zh: "热中国茶", description: "Hot Chinese tea.", description_zh: "热中国茶。", price: 1.5, image: "hot-tea", image_url: "", option_ids: [], is_active: true },
  { id: "item_iced_tea", category_id: "cat_drinks", name: "Iced Chinese Tea", name_en: "Iced Chinese Tea", name_zh: "冻中国茶", description: "Chilled Chinese tea.", description_zh: "冻中国茶。", price: 2, image: "iced-tea", image_url: "", option_ids: [], is_active: true },
  { id: "item_daily_soup", category_id: "cat_rice", name: "例汤", name_en: "", name_zh: "例汤", description: "", description_zh: "每日例汤。", price: 4, image: "steamed-rice", image_url: "", option_ids: [], is_active: true },
];

function itemById(id: string): MenuItem {
  const item = SAMPLE_ITEMS.find((entry) => entry.id === id);
  if (!item) throw new Error(`Missing sample item ${id}`);
  return item;
}

function makeItem(id: string, quantity: number, options: string[] = [], remarks = ""): OrderItem {
  const menuItem = itemById(id);
  return {
    id: `line_${id}_${quantity}_${options.join("-")}`,
    menu_item_id: menuItem.id,
    item_name: menuItem.name,
    quantity,
    unit_price: menuItem.price,
    line_total: lineTotal(menuItem.price, quantity),
    selected_options: options,
    remarks,
  };
}

function shiftDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return todayIso(date);
}

function makeOrder(
  index: number,
  status: PreOrder["status"],
  payment: PreOrder["payment_status"],
  pickupOffset: number,
  time: string,
  items: OrderItem[],
  remarks = "",
): PreOrder {
  const pickupDate = shiftDate(pickupOffset);
  const sum = sumItems(items);
  const userPay = payment === "PAID" ? Math.ceil(sum / 5) * 5 : null;
  return {
    id: `ord_${index}`,
    receipt_id: formatReceiptId(100000 + index - 1, pickupDate),
    pickup_at: localDateAndTimeToUtcIso(pickupDate, time),
    sum_total: sum,
    user_pay: userPay,
    change_amount: userPay === null ? null : Math.round((userPay - sum) * 100) / 100,
    payment_status: payment,
    status,
    remarks,
    items,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

export function createSampleOrders(): PreOrder[] {
  return [
    makeOrder(1, "PRE_ORDER", "PAID", 0, "11:30", [makeItem("item_soy", 1, ["Less soy sauce"]), makeItem("item_lemon", 2)], "Call when ready"),
    makeOrder(2, "PRE_ORDER", "UNPAID", 0, "12:00", [makeItem("item_dry", 2, ["No Onion"])]),
    makeOrder(3, "PRE_ORDER", "PAID", 0, "12:30", [makeItem("item_chicken_rice", 1), makeItem("item_hot_tea", 1)]),
    makeOrder(4, "PRE_ORDER", "UNPAID", 1, "17:00", [makeItem("item_white", 1, ["No spring onion"]), makeItem("item_steam_rice", 2)]),
    makeOrder(5, "PRE_ORDER", "PAID", 1, "18:15", [makeItem("item_roast", 2), makeItem("item_iced_tea", 2)]),
    makeOrder(6, "TAKEN", "PAID", -1, "11:00", [makeItem("item_soy_rice", 1), makeItem("item_lemon", 1)]),
    makeOrder(7, "TAKEN", "PAID", -1, "12:45", [makeItem("item_soup", 1, ["Extra chili"])]),
    makeOrder(8, "TAKEN", "UNPAID", -2, "19:00", [makeItem("item_wing", 3)]),
    makeOrder(9, "CANCELLED", "UNPAID", 0, "13:00", [makeItem("item_feet", 2)], "Customer cancelled"),
    makeOrder(10, "CANCELLED", "PAID", -1, "16:20", [makeItem("item_wanton_soup", 1)]),
    makeOrder(11, "ARCHIVED", "PAID", -3, "10:30", [makeItem("item_soy", 2), makeItem("item_dry", 1)]),
    makeOrder(12, "PRE_ORDER", "UNPAID", 2, "11:15", [makeItem("item_white", 1), makeItem("item_chicken_rice", 2)]),
    makeOrder(13, "PRE_ORDER", "PAID", 2, "12:10", [makeItem("item_roast", 1, ["Less soy sauce"])]),
    makeOrder(14, "TAKEN", "PAID", -2, "18:40", [makeItem("item_soy", 1), makeItem("item_steam_rice", 1)]),
    makeOrder(15, "PRE_ORDER", "UNPAID", 0, "19:30", [makeItem("item_dry", 1), makeItem("item_lemon", 1)]),
    makeOrder(16, "PRE_ORDER", "PAID", 3, "11:45", [makeItem("item_wing", 2), makeItem("item_hot_tea", 2)]),
    makeOrder(17, "TAKEN", "PAID", -4, "12:20", [makeItem("item_chicken_rice", 3)]),
    makeOrder(18, "PRE_ORDER", "UNPAID", 1, "13:10", [makeItem("item_soup", 2, ["No Onion"])]),
    makeOrder(19, "CANCELLED", "UNPAID", 1, "15:00", [makeItem("item_iced_tea", 4)]),
    makeOrder(20, "PRE_ORDER", "PAID", 0, "20:00", [makeItem("item_soy_rice", 2), makeItem("item_lemon", 2)]),
    makeOrder(21, "PRE_ORDER", "UNPAID", 4, "11:00", [makeItem("item_feet", 1), makeItem("item_wanton_soup", 1)]),
    makeOrder(22, "TAKEN", "PAID", -1, "14:00", [makeItem("item_white", 2)]),
    makeOrder(23, "PRE_ORDER", "PAID", 0, "10:15", [
      makeItem("item_soy", 1, ["Less soy sauce"]),
      makeItem("item_white", 1),
      makeItem("item_roast", 1),
      makeItem("item_dry", 2),
      makeItem("item_lemon", 2),
    ]),
    makeOrder(25, "PRE_ORDER", "PAID", 0, "09:40", [makeItem("item_daily_soup", 2)]),
    makeOrder(24, "PRE_ORDER", "UNPAID", 0, "10:45", [
      makeItem("item_soy", 2),
      makeItem("item_wing", 1, ["No Onion"]),
      makeItem("item_feet", 1),
      makeItem("item_soup", 1),
      makeItem("item_chicken_rice", 1),
      makeItem("item_hot_tea", 2),
    ]),
  ];
}

export const SAMPLE_RECEIPT_SEQ = 100025;
