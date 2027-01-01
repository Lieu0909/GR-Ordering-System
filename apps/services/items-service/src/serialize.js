import { asId, asIso, asMoney } from "../../utils-services/src/http.js";

export function serializeCategory(row) {
  return {
    id: asId(row.id),
    name: row.name || row.name_en || row.name_zh || "",
    name_en: row.name_en || "",
    name_zh: row.name_zh || "",
    sort_order: Number(row.sort_order ?? 0),
    is_active: Boolean(row.is_active),
    created_at: asIso(row.created_at),
    updated_at: asIso(row.updated_at),
  };
}

export function serializeItem(row, optionIds = []) {
  const weightKg = row.weight_kg === null || row.weight_kg === undefined ? null : Number(row.weight_kg);
  return {
    id: asId(row.id),
    category_id: asId(row.category_id) || "",
    name: row.name || row.name_en || row.name_zh || "",
    name_en: row.name_en || "",
    name_zh: row.name_zh || "",
    description: row.description || "",
    description_zh: row.description_zh || "",
    price: asMoney(row.price) ?? 0,
    image: row.image || "",
    image_url: row.image_url || "",
    option_ids: optionIds,
    weights_enabled: Boolean(row.weights_enabled),
    weight_kg: row.weights_enabled ? weightKg : null,
    weight_unit: row.weights_enabled ? row.weight_unit || "kg" : null,
    sort_order: Number(row.sort_order ?? 0),
    is_active: Boolean(row.is_active),
    created_at: asIso(row.created_at),
    updated_at: asIso(row.updated_at),
  };
}

export function serializeOption(row) {
  return {
    id: asId(row.id),
    name: row.name || row.name_en || row.name_zh || "",
    name_en: row.name_en || "",
    name_zh: row.name_zh || "",
    is_active: Boolean(row.is_active),
    created_at: asIso(row.created_at),
    updated_at: asIso(row.updated_at),
  };
}

export function serializeOrderItem(row) {
  const options = Array.isArray(row.selected_options)
    ? row.selected_options
    : typeof row.selected_options === "string"
      ? JSON.parse(row.selected_options)
      : [];
  return {
    id: asId(row.id),
    menu_item_id: asId(row.menu_item_id) || "",
    category_id: asId(row.category_id) || "",
    item_name: row.item_name,
    item_name_en: row.item_name_en || "",
    item_name_zh: row.item_name_zh || "",
    quantity: Number(row.quantity),
    unit_price: asMoney(row.unit_price) ?? 0,
    line_total: asMoney(row.line_total) ?? 0,
    selected_options: options,
    remarks: row.remarks || "",
    weight_kg: row.weight_kg === null || row.weight_kg === undefined ? null : Number(row.weight_kg),
    weight_unit: row.weight_kg === null || row.weight_kg === undefined ? null : row.weight_unit || "kg",
  };
}

export function serializeOrder(row, items = []) {
  return {
    id: asId(row.id),
    receipt_id: row.receipt_id,
    pickup_at: asIso(row.pickup_at),
    sum_total: asMoney(row.sum_total) ?? 0,
    user_pay: asMoney(row.user_pay),
    change_amount: asMoney(row.change_amount),
    payment_status: row.payment_status,
    status: row.status,
    remarks: row.remarks || "",
    items: items.map(serializeOrderItem),
    created_at: asIso(row.created_at),
    updated_at: asIso(row.updated_at),
  };
}

export function serializeSettings(row) {
  return {
    theme: row.theme,
    language: row.language,
    receipt_id_mode: row.receipt_id_mode,
    self_payment_confirm: Boolean(row.self_payment_confirm),
    default_payment_status: row.default_payment_status === "PAID" ? "PAID" : "UNPAID",
  };
}
