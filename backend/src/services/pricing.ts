import type { Coupon } from "@prisma/client";
import { HttpError } from "../middleware/error";

// "Telangana=50, Maharashtra=90" or one pair per line.
export function parseStates(text: string) {
  const out: Record<string, number> = {};
  for (const part of text.split(/[,\n]/)) {
    const [name, value] = part.split("=").map((x) => x?.trim());
    if (name && value && Number.isFinite(Number(value)) && Number(value) >= 0) out[name.toLowerCase()] = Number(value);
  }
  return out;
}

type Rules = { deliveryCharge: number | null; freeDeliveryAbove: number | null; deliveryByState: Record<string, number> };

// null means "to be confirmed". Keep in step with frontend/lib/pricing.ts.
export function deliveryFor(rules: Rules, subtotal: number, state: string) {
  if (rules.freeDeliveryAbove !== null && subtotal >= rules.freeDeliveryAbove) return 0;
  return rules.deliveryByState[state.trim().toLowerCase()] ?? rules.deliveryCharge;
}

export function couponDiscount(coupon: Coupon | null, subtotal: number) {
  if (!coupon || !coupon.active) throw new HttpError(409, "That coupon code is not valid.");
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new HttpError(409, "This coupon has expired.");
  if (coupon.maxUses !== null && coupon.uses >= coupon.maxUses) throw new HttpError(409, "This coupon has been fully used.");
  if (subtotal < Number(coupon.minSubtotal)) throw new HttpError(409, `This coupon needs a subtotal of ₹${Number(coupon.minSubtotal)} or more.`);
  const raw = coupon.type === "PERCENT" ? (subtotal * Number(coupon.value)) / 100 : Number(coupon.value);
  return Math.min(subtotal, Math.round(raw * 100) / 100);
}
