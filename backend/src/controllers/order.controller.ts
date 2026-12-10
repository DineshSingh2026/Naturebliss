import type { Request, Response } from "express";
import { HttpError } from "../middleware/error";
import * as orders from "../services/order.service";
import { orderMessage, whatsappUrl } from "../services/whatsapp.service";
import { orderSchema } from "../validators/order.validator";

export const createOrder = async (req: Request, res: Response) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new HttpError(400, issue.message, String(issue.path.at(-1) ?? ""));
  }
  res.status(201).json(await orders.placeOrder(parsed.data));
};

export const getOrder = async (req: Request, res: Response) => {
  const o = await orders.findOrder(String(req.params.orderNumber), String(req.query.key ?? ""));
  if (!o) throw new HttpError(404, "Order not found.");
  const message = orderMessage(o);
  res.set("Cache-Control", "no-store").json({
    orderNumber: o.orderNumber, status: o.status, payment: o.paymentPreference,
    subtotal: Number(o.subtotal), discount: Number(o.discount), couponCode: o.couponCode,
    courier: o.courier, trackingNumber: o.trackingNumber,
    deliveryCharge: o.deliveryCharge === null ? null : Number(o.deliveryCharge),
    total: o.total === null ? null : Number(o.total),
    items: o.items.map((i) => ({ name: i.productName, size: i.size, quantity: i.quantity, lineTotal: Number(i.lineTotal) })),
    message, whatsappUrl: whatsappUrl(message),
  });
};
