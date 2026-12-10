import { Prisma } from "@prisma/client";
import { randomBytes, randomInt } from "node:crypto";
import { db } from "../db";
import { HttpError } from "../middleware/error";
import type { OrderInput } from "../validators/order.validator";
import { getSettings, visible } from "./catalog.service";

const ref = (o: { orderNumber: string; accessToken: string }) => ({ orderNumber: o.orderNumber, key: o.accessToken });

function orderNumber() {
  const d = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).replaceAll("-", "").slice(2);
  const chars = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  return `NB-${d}-${Array.from({ length: 5 }, () => chars[randomInt(chars.length)]).join("")}`;
}

export async function placeOrder({ idempotencyKey, customer: c, items, expectedSubtotal }: OrderInput) {
  const existing = await db.order.findUnique({ where: { idempotencyKey } });
  if (existing) return ref(existing);

  const settings = await getSettings();
  if (c.payment === "COD" && !settings.codEnabled) throw new HttpError(400, "Cash on Delivery is not available right now.");

  const wanted = new Map<string, number>();
  for (const i of items) wanted.set(i.variantId, (wanted.get(i.variantId) ?? 0) + i.quantity);

  try {
    return ref(await db.$transaction(async (tx) => {
      const variants = await tx.productVariant.findMany({
        where: { id: { in: [...wanted.keys()] }, active: true, product: visible },
        include: { product: true, inventory: true },
      });
      if (variants.length !== wanted.size) throw new HttpError(409, "Some items in your cart are no longer available.");

      const lines = variants.map((v) => {
        const quantity = wanted.get(v.id)!;
        const inv = v.inventory;
        if (!inv?.inStock || (inv.quantity !== null && inv.quantity < quantity)) {
          throw new HttpError(409, `${v.product.name} is not available in the requested quantity.`);
        }
        return {
          variantId: v.id, productName: v.product.name, variantName: v.name, size: v.size,
          unitPrice: v.price, quantity, lineTotal: v.price.mul(quantity),
        };
      });

      const subtotal = lines.reduce((s, l) => s.add(l.lineTotal), new Prisma.Decimal(0));
      if (!subtotal.equals(expectedSubtotal)) throw new HttpError(409, "Prices have changed. Please review your cart and submit again.");
      const delivery = settings.deliveryCharge;

      // An unverified form never overwrites an existing customer record; the order keeps its own details.
      const customer = await tx.customer.upsert({
        where: { phone: c.phone }, update: {}, create: { phone: c.phone, name: c.name, email: c.email || null },
      });
      const address = await tx.address.create({
        data: { customerId: customer.id, house: c.house, street: c.street, city: c.city, state: c.state, pincode: c.pincode },
      });
      return tx.order.create({
        data: {
          orderNumber: orderNumber(), accessToken: randomBytes(18).toString("base64url"), idempotencyKey,
          customerId: customer.id, addressId: address.id,
          customerName: c.name, customerPhone: c.phone, customerEmail: c.email || null, notes: c.notes || null,
          paymentPreference: c.payment, paymentStatus: c.payment === "COD" ? "COD_PENDING" : "NOT_PAID",
          subtotal, deliveryCharge: delivery, total: delivery === null ? null : subtotal.add(delivery),
          items: { create: lines },
        },
      });
    }));
  } catch (e) {
    // Two identical submissions racing each other: return the one that won.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const winner = await db.order.findUnique({ where: { idempotencyKey } });
      if (winner) return ref(winner);
    }
    throw e;
  }
}

export const findOrder = (orderNumber: string, accessToken: string) =>
  db.order.findFirst({ where: { orderNumber, accessToken }, include: { items: true, address: true } });
