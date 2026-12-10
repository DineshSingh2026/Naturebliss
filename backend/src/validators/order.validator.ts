import { z } from "zod";

const text = (label: string, min = 2, max = 120) =>
  z.string().trim().min(min, `Please enter ${label}`).max(max, `${label} is too long`);

export const customerSchema = z.object({
  name: text("your full name"),
  phone: z.string().transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+?91|0)(?=\d{10}$)/, ""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number")),
  email: z.union([z.literal(""), z.string().trim().email("Enter a valid email").max(160)]),
  house: text("house / building details", 1),
  street: text("street / area"),
  city: text("your city"),
  state: text("your state"),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code"),
  notes: z.string().trim().max(500, "Keep instructions under 500 characters"),
  payment: z.enum(["DIRECT", "COD"], { message: "Choose a payment preference" }),
});

export const orderSchema = z.object({
  idempotencyKey: z.string().uuid(),
  customer: customerSchema,
  items: z.array(z.object({ variantId: z.string().min(1).max(40), quantity: z.number().int().min(1).max(20) }))
    .min(1, "Your cart is empty").max(50),
  expectedSubtotal: z.number().nonnegative(),
  couponCode: z.string().trim().toUpperCase().max(30).optional(),
});
export type OrderInput = z.infer<typeof orderSchema>;
