export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatMoney(value: number | null | undefined): string {
  const amount = Number.isFinite(value) ? Number(value) : 0;
  return `$${amount.toFixed(2)}`;
}

export function parseMoney(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? roundMoney(parsed) : null;
}

export function lineTotal(unitPrice: number, quantity: number): number {
  return roundMoney(unitPrice * quantity);
}

export function sumItems(items: { unit_price: number; quantity: number }[]): number {
  return roundMoney(items.reduce((total, item) => total + item.unit_price * item.quantity, 0));
}

export function changeDue(userPay: number | null, sumTotal: number): number | null {
  if (userPay === null) return null;
  return roundMoney(userPay - sumTotal);
}

export type UserPayIssue = "below_total" | "paid_below_total";

export function userPayIssue(
  userPay: number | null,
  sumTotal: number,
  paymentStatus?: "PAID" | "UNPAID",
): UserPayIssue | null {
  if (userPay !== null && userPay < sumTotal) return "below_total";
  if (paymentStatus === "PAID" && (userPay === null || userPay < sumTotal)) return "paid_below_total";
  return null;
}
