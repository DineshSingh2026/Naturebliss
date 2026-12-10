import { z } from "zod";
import { HttpError } from "../middleware/error";

export function parse<T extends z.ZodType>(schema: T, body: unknown): z.infer<T> {
  const r = schema.safeParse(body);
  if (!r.success) {
    const i = r.error.issues[0];
    throw new HttpError(400, `${i.path.join(" › ")}: ${i.message}`);
  }
  return r.data;
}

const optional = z.string().trim().max(4000).transform((v) => v || null);
const imageUrl = z.string().regex(/^\/(images\/[\w\-./]+|api\/media\/\w+)$/, "Upload an image");

export const loginSchema = z.object({ email: z.string().trim().toLowerCase().max(160), password: z.string().min(1).max(200) });
export const passwordSchema = z.object({ current: z.string().max(200), next: z.string().min(10, "Use at least 10 characters").max(200) });
export const userSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(160),
  password: z.string().min(10, "Use at least 10 characters").max(200),
  role: z.enum(["OWNER", "STAFF"]),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  categoryId: z.string().min(1),
  description: z.string().trim().min(2).max(4000),
  ingredients: optional, benefits: optional, directions: optional,
  featured: z.boolean(), favourite: z.boolean(), published: z.boolean(),
  images: z.array(z.object({ url: imageUrl, alt: z.string().trim().max(160) })).max(8),
  variants: z.array(z.object({
    id: z.string().optional(),
    name: z.string().trim().max(60).transform((v) => v || null),
    size: z.string().trim().max(40).transform((v) => v || null),
    price: z.number().positive("Enter a price").max(1_000_000).multipleOf(0.01),
    inStock: z.boolean(),
    quantity: z.number().int().min(0).max(100_000).nullable(),
  })).min(1, "Add at least one price").max(20),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  description: optional,
  imageUrl: imageUrl.nullable(),
  enabled: z.boolean(),
  sortOrder: z.number().int().min(0).max(1000),
});

export const orderUpdateSchema = z.object({
  status: z.enum(["PENDING_CONFIRMATION", "CONFIRMED", "PROCESSING", "DISPATCHED", "DELIVERED", "CANCELLED"]),
  paymentStatus: z.enum(["NOT_PAID", "PAYMENT_PENDING", "PAID", "COD_PENDING", "COD_COLLECTED", "REFUNDED"]),
  deliveryCharge: z.number().min(0).max(100_000).multipleOf(0.01).nullable(),
  courier: z.string().trim().max(60).transform((v) => v || null).optional(),
  trackingNumber: z.string().trim().max(80).transform((v) => v || null).optional(),
});

export const couponSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,20}$/, "Use 3–20 letters or numbers"),
  type: z.enum(["PERCENT", "FLAT"]),
  value: z.number().positive().max(100_000).multipleOf(0.01),
  minSubtotal: z.number().min(0).max(1_000_000),
  maxUses: z.number().int().positive().nullable(),
  expiresAt: z.string().regex(/^\d{4}-\d\d-\d\d$/).nullable(),
  active: z.boolean(),
}).refine((c) => c.type !== "PERCENT" || c.value <= 90, { message: "Percentage cannot exceed 90", path: ["value"] });

export const settingsSchema = z.object({
  announcement: z.string().trim().max(120),
  promoText: z.string().trim().max(200),
  heroHeading: z.string().trim().min(2).max(80),
  heroSubtitle: z.string().trim().max(240),
  heroImage: imageUrl,
  brandIntro: z.string().trim().max(1500),
  email: z.string().trim().email().max(160),
  instagram: z.string().trim().url().startsWith("https://").max(200),
  location: z.string().trim().max(200),
  codEnabled: z.enum(["true", "false"]),
  deliveryCharge: z.string().trim().regex(/^(\d{1,5}(\.\d{1,2})?)?$/, "Enter an amount or leave empty"),
  freeDeliveryAbove: z.string().trim().regex(/^(\d{1,6}(\.\d{1,2})?)?$/, "Enter an amount or leave empty"),
  deliveryByState: z.string().trim().max(2000),
}).partial();
