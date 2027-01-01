export type Theme = "light" | "dark";
export type Locale = "en" | "zh";
export type ReceiptIdMode = "AUTO" | "MANUAL";
export type PaymentStatus = "PAID" | "UNPAID";
export type OrderStatus = "PRE_ORDER" | "TAKEN" | "CANCELLED" | "ARCHIVED";
export type SortDir = "asc" | "desc";
export type ReportSortBy = "receipt_id" | "pickup" | "sum";

export type MenuCategory = {
  id: string;
  name: string;
  name_en?: string;
  name_zh: string;
  sort_order: number;
  is_active: boolean;
};

export type MenuItem = {
  id: string;
  category_id: string;
  name: string;
  name_en?: string;
  name_zh: string;
  description: string;
  description_zh: string;
  price: number;
  image: string;
  image_url?: string;
  option_ids?: string[];
  weights_enabled?: boolean;
  weight_kg?: number | null;
  weight_unit?: "kg" | "只" | null;
  sort_order: number;
  is_active: boolean;
};

export type MenuOption = {
  id: string;
  name: string;
  name_en?: string;
  name_zh: string;
  is_active: boolean;
};

export type OrderItem = {
  id: string;
  menu_item_id: string;
  category_id?: string;
  item_name: string;
  item_name_en?: string;
  item_name_zh?: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  selected_options: string[];
  remarks: string;
  weight_kg?: number | null;
  weight_unit?: "kg" | "只" | null;
};

export type PreOrder = {
  id: string;
  receipt_id: string;
  pickup_at: string;
  sum_total: number;
  user_pay: number | null;
  change_amount: number | null;
  payment_status: PaymentStatus;
  status: OrderStatus;
  remarks: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
};

export type AppSettings = {
  theme: Theme;
  language: Locale;
  receipt_id_mode: ReceiptIdMode;
  self_payment_confirm: boolean;
  default_payment_status: PaymentStatus;
};

export type Paginated<T> = {
  page: number;
  page_size: number;
  total: number;
  rows: T[];
};

export type OrderDraft = {
  id?: string;
  receipt_id: string;
  pickup_datetime: string;
  user_pay: string;
  remarks: string;
  items: OrderItem[];
  payment_status: PaymentStatus;
  status: OrderStatus;
};

export type ReportFilters = {
  category_id?: string;
  from_date?: string;
  to_date?: string;
  from_datetime?: string;
  to_datetime?: string;
  status?: OrderStatus | "ALL";
  search?: string;
  sort_by: ReportSortBy;
  sort_dir: SortDir;
  page: number;
  page_size: number;
};

export type ReportOrderLine = {
  name: string;
  quantity: number;
  options: string[];
  remarks: string;
  weight_kg?: number | null;
  weight_unit?: "kg" | "只" | null;
};

export type ReportRow = {
  id: string;
  receipt_id: string;
  pickup_at: string;
  pickup_date: string;
  pickup_time: string;
  order: string;
  items: ReportOrderLine[];
  sum_total: number;
  payment_status: PaymentStatus;
  status: OrderStatus;
};

export type NotificationTone = "success" | "error" | "info";
