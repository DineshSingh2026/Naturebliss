// Mirrors backend/src/services/pricing.ts for display; the server calculates the saved amounts.
export type DeliveryRules = { deliveryCharge: number | null; freeDeliveryAbove: number | null; deliveryByState: Record<string, number> };

export function deliveryFor(rules: DeliveryRules | null | undefined, subtotal: number, state = "") {
  if (!rules) return null;
  if (rules.freeDeliveryAbove !== null && subtotal >= rules.freeDeliveryAbove) return 0;
  const byState = rules.deliveryByState[state.trim().toLowerCase()];
  if (byState !== undefined) return byState;
  // Without a chosen state, a flat figure would be misleading if some states differ.
  if (!state && Object.keys(rules.deliveryByState).length) return null;
  return rules.deliveryCharge;
}

export const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
  "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];
