import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "@/constants";

export function clampPageSize(pageSize?: number): number {
  if (!pageSize || !Number.isFinite(pageSize) || pageSize < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(Math.floor(pageSize), MAX_PAGE_SIZE);
}

export function clampPage(page?: number): number {
  if (!page || !Number.isFinite(page) || page < 1) return 1;
  return Math.floor(page);
}

export function paginate<T>(rows: T[], page: number, pageSize: number) {
  const safeSize = clampPageSize(pageSize);
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / safeSize));
  const safePage = Math.min(clampPage(page), totalPages);
  const start = (safePage - 1) * safeSize;
  return {
    page: safePage,
    page_size: safeSize,
    total,
    totalPages,
    rows: rows.slice(start, start + safeSize),
  };
}
