export {
  ALLOWED_IMAGE_MIME_TYPES,
  IMAGE_TOO_LARGE_CODE,
  IMAGE_TOO_LARGE_MESSAGE,
  IMAGE_TYPE_INVALID_CODE,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_LABEL,
} from "../../../../packages/shared/imageLimits.js";

export {
  SESSION_EXPIRED_CODE,
  SESSION_EXPIRED_MESSAGE,
  SESSION_TTL_SECONDS,
} from "../../../../packages/shared/session.js";

export const SHOP_NAME = "老香港油鸡";
export const SHOP_TIMEZONE = "Asia/Kuala_Lumpur";
export const JSON_BODY_LIMIT = "8mb";

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;

export const ORDER_STATUS = Object.freeze({
  PRE_ORDER: "PRE_ORDER",
  TAKEN: "TAKEN",
  CANCELLED: "CANCELLED",
  ARCHIVED: "ARCHIVED",
});

export const ORDER_STATUSES = Object.freeze(Object.values(ORDER_STATUS));

export const PAYMENT_STATUS = Object.freeze({
  PAID: "PAID",
  UNPAID: "UNPAID",
});

export const PAYMENT_STATUSES = Object.freeze(Object.values(PAYMENT_STATUS));

export const RECEIPT_PREFIX = "O";
export const RECEIPT_SEQUENCE_START = 100000;
export const RECEIPT_SEQUENCE_NAME = "pre_order";

export const RECEIPT_ID_MODE = Object.freeze({
  AUTO: "AUTO",
  MANUAL: "MANUAL",
});

export const THEME = Object.freeze({
  LIGHT: "light",
  DARK: "dark",
});

export const LANGUAGE = Object.freeze({
  EN: "en",
  ZH: "zh",
});

export const REPORT_ID = Object.freeze({
  GET_ALL_ORDER_REPORT: "GET_ALL_ORDER_REPORT",
});

// Company codes stay on 1000 boundaries. Employee IDs use code+1 .. code+999.
// The reserved company code itself is not an employee ID.
export const EMPLOYEE_ID_BLOCK_SIZE = 1000;

// Per-company employee cap. Lowering this blocks new employees only.
// It must stay less than or equal to EMPLOYEE_ID_BLOCK_SIZE.
export const MAX_EMPLOYEES_PER_COMPANY = 1000;

export const EMPLOYEE_LIMIT_REACHED = "EMPLOYEE_LIMIT_REACHED";
export const EMPLOYEE_LIMIT_MESSAGE = "Reached employee limit. Please contact us for more capacity.";

export function assertEmployeeCap(cap = MAX_EMPLOYEES_PER_COMPANY) {
  if (!Number.isInteger(cap) || cap < 1 || cap > EMPLOYEE_ID_BLOCK_SIZE) {
    throw new Error(
      `MAX_EMPLOYEES_PER_COMPANY must be an integer from 1 to ${EMPLOYEE_ID_BLOCK_SIZE}.`,
    );
  }
  return cap;
}
