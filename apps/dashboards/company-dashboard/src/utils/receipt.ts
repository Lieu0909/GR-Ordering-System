import { RECEIPT_PREFIX, RECEIPT_SEQUENCE_START } from "@/constants";
import { compactDate } from "@/utils/date";

export function formatReceiptId(sequence: number, isoDate: string): string {
  return `${RECEIPT_PREFIX}${sequence}-${compactDate(isoDate)}`;
}

export function nextReceiptSequence(current: number | null | undefined): number {
  if (!current || current < RECEIPT_SEQUENCE_START) return RECEIPT_SEQUENCE_START;
  return current;
}

export function isDuplicateReceipt(
  receiptId: string,
  orders: { id: string; receipt_id: string }[],
  currentId?: string,
): boolean {
  const normalized = receiptId.trim().toUpperCase();
  return orders.some(
    (order) => order.receipt_id.trim().toUpperCase() === normalized && order.id !== currentId,
  );
}
