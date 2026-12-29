import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "../constants.js";

export function clampPage(page) {
  const parsed = Number.parseInt(page ?? 1, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  return parsed;
}

export function clampPageSize(pageSize) {
  const parsed = Number.parseInt(pageSize ?? DEFAULT_PAGE_SIZE, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(parsed, MAX_PAGE_SIZE);
}

export function pageOffset(page, pageSize) {
  return (page - 1) * pageSize;
}
