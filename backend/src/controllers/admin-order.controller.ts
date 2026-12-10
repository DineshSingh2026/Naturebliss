import { OrderStatus, Prisma } from "@prisma/client";
import type { Request, Response } from "express";
import { db } from "../db";
import { audit } from "../middleware/auth";
import { HttpError } from "../middleware/error";
import { orderUpdateSchema, parse } from "../validators/admin.validator";

const SOLD: OrderStatus[] = ["CONFIRMED", "PROCESSING", "DISPATCHED", "DELIVERED"];
const day = (v: unknown, time: string) =>
  typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) ? new Date(`${v}T${time}+05:30`) : undefined;

// Lists carry the ordered products but never the customer-link token.
const listing = { omit: { accessToken: true, idempotencyKey: true }, include: { items: true } } as const;

export const listOrders = async (req: Request, res: Response) => {
  const q = String(req.query.q ?? "").trim().slice(0, 60);
  const status = Object.values(OrderStatus).find((s) => s === req.query.status);
  const page = Math.max(1, Number(req.query.page) || 1);
  const where: Prisma.OrderWhereInput = {
    status,
    createdAt: { gte: day(req.query.from, "00:00:00"), lte: day(req.query.to, "23:59:59.999") },
    ...(q && { OR: [
      { orderNumber: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { customerPhone: { contains: q } },
    ] }),
  };
  const [orders, count] = await Promise.all([
    db.order.findMany({ ...listing, where, orderBy: { createdAt: "desc" }, skip: (page - 1) * 25, take: 25 }),
    db.order.count({ where }),
  ]);
  res.json({ orders, count, page, pages: Math.max(1, Math.ceil(count / 25)) });
};

export const getOrder = async (req: Request, res: Response) => {
  const o = await db.order.findUnique({ where: { id: String(req.params.id) }, include: { items: true, address: true } });
  if (!o) throw new HttpError(404, "Order not found.");
  const { accessToken: _a, idempotencyKey: _i, ...safe } = o;
  res.json(safe);
};

export const updateOrder = async (req: Request, res: Response) => {
  const { status, paymentStatus, deliveryCharge } = parse(orderUpdateSchema, req.body);
  const id = String(req.params.id);
  await db.$transaction(async (tx) => {
    // Row lock so two admins cannot deduct stock twice.
    await tx.$queryRaw`SELECT 1 FROM "Order" WHERE id = ${id} FOR UPDATE`;
    const o = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!o) throw new HttpError(404, "Order not found.");

    // Tracked stock leaves on confirmation and returns if the order is cancelled or re-opened.
    const deduct = SOLD.includes(status);
    if (deduct !== o.stockDeducted) {
      for (const item of o.items) {
        if (!item.variantId) continue;
        const r = await tx.inventory.updateMany({
          where: { variantId: item.variantId, quantity: deduct ? { gte: item.quantity } : { not: null } },
          data: { quantity: { increment: deduct ? -item.quantity : item.quantity } },
        });
        if (deduct && !r.count) {
          const inv = await tx.inventory.findUnique({ where: { variantId: item.variantId } });
          if (inv && inv.quantity !== null) throw new HttpError(409, `Not enough stock of ${item.productName} (${inv.quantity} left).`);
        }
      }
    }
    await tx.order.update({
      where: { id },
      data: {
        status, paymentStatus, deliveryCharge, stockDeducted: deduct,
        total: deliveryCharge === null ? null : o.subtotal.add(deliveryCharge),
      },
    });
  });
  await audit(res, `status:${status} payment:${paymentStatus}`, "order", id);
  res.json({ ok: true });
};

export const dashboard = async (_req: Request, res: Response) => {
  const live = { deletedAt: null };
  const [products, active, outOfStock, orders, pending, confirmed, sales, received, recent] = await Promise.all([
    db.product.count({ where: live }),
    db.product.count({ where: { ...live, published: true } }),
    db.product.count({ where: { ...live, variants: { none: { active: true, inventory: { inStock: true, OR: [{ quantity: null }, { quantity: { gt: 0 } }] } } } } }),
    db.order.count(),
    db.order.count({ where: { status: "PENDING_CONFIRMATION" } }),
    db.order.count({ where: { status: "CONFIRMED" } }),
    db.order.aggregate({ where: { status: { in: SOLD }, paymentStatus: { not: "REFUNDED" } }, _sum: { subtotal: true } }),
    db.order.aggregate({ where: { status: { not: "CANCELLED" }, paymentStatus: { in: ["PAID", "COD_COLLECTED"] } }, _sum: { subtotal: true } }),
    db.order.findMany({ ...listing, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  res.json({ products, active, outOfStock, orders, pending, confirmed, sales: Number(sales._sum.subtotal ?? 0), received: Number(received._sum.subtotal ?? 0), recent });
};
