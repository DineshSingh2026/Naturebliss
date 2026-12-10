import { Prisma, ReviewStatus } from "@prisma/client";
import type { Request, Response } from "express";
import { z } from "zod";
import { db } from "../db";
import { audit } from "../middleware/auth";
import { HttpError } from "../middleware/error";
import { visible } from "../services/catalog.service";
import { couponDiscount } from "../services/pricing";
import { couponSchema, parse } from "../validators/admin.validator";

const today = (offset = 0) => new Date(Date.now() - offset * 86400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

/* Coupons */
export const checkCoupon = async (req: Request, res: Response) => {
  const { code, subtotal } = parse(z.object({ code: z.string().trim().toUpperCase().max(30), subtotal: z.number().nonnegative() }), req.body);
  const discount = couponDiscount(await db.coupon.findUnique({ where: { code } }), subtotal);
  res.json({ code, discount });
};

export const listCoupons = async (_req: Request, res: Response) => { res.json(await db.coupon.findMany({ orderBy: { createdAt: "desc" } })); };

export const saveCoupon = async (req: Request, res: Response) => {
  const { expiresAt, ...data } = parse(couponSchema, req.body);
  const id = req.params.id ? String(req.params.id) : null;
  // A coupon stays valid until the end of its expiry date in India.
  const values = { ...data, expiresAt: expiresAt ? new Date(`${expiresAt}T23:59:59+05:30`) : null };
  try {
    const c = id ? await db.coupon.update({ where: { id }, data: values }) : await db.coupon.create({ data: values });
    await audit(res, id ? "update" : "create", "coupon", c.id);
    res.status(id ? 200 : 201).json({ id: c.id });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") throw new HttpError(409, "That code already exists.");
    throw e;
  }
};

/* Reviews: nothing is shown until the owner approves it. */
const product = async (slug: string) => {
  const p = await db.product.findFirst({ where: { ...visible, slug }, select: { id: true } });
  if (!p) throw new HttpError(404, "Product not found.");
  return p;
};

export const listReviews = async (req: Request, res: Response) => {
  const { id } = await product(String(req.params.slug));
  res.json(await db.review.findMany({ where: { productId: id, status: "APPROVED" }, orderBy: { createdAt: "desc" }, take: 50, select: { id: true, name: true, rating: true, text: true, createdAt: true } }));
};

export const createReview = async (req: Request, res: Response) => {
  const body = parse(z.object({
    name: z.string().trim().min(2).max(60),
    rating: z.number().int().min(1).max(5),
    text: z.string().trim().min(5, "Please write a few words").max(600),
    website: z.string().max(200).optional(), // honeypot, hidden from people
  }), req.body);
  const { id } = await product(String(req.params.slug));
  if (!body.website) await db.review.create({ data: { productId: id, name: body.name, rating: body.rating, text: body.text } });
  res.status(201).json({ ok: true });
};

export const allReviews = async (_req: Request, res: Response) => {
  res.json(await db.review.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 200, include: { product: { select: { name: true } } } }));
};

export const moderateReview = async (req: Request, res: Response) => {
  const { status } = parse(z.object({ status: z.enum(ReviewStatus) }), req.body);
  const id = String(req.params.id);
  await db.review.update({ where: { id }, data: { status } });
  await audit(res, status.toLowerCase(), "review", id);
  res.json({ ok: true });
};

/* Anonymous analytics */
export const track = async (req: Request, res: Response) => {
  const parsed = z.object({ kind: z.enum(["view", "cart"]), key: z.string().max(100) }).safeParse(req.body);
  res.status(204).end();
  if (!parsed.success) return;
  const { kind, key } = parsed.data;
  // Only real pages and variants are counted, so junk cannot fill the table.
  const [, section, slug] = key.split("/");
  const known = kind === "cart" ? await db.productVariant.count({ where: { id: key } })
    : ["/", "/shop", "/cart", "/checkout", "/about", "/contact"].includes(key) ? 1
    : section === "products" ? await db.product.count({ where: { slug } })
    : section === "categories" ? await db.category.count({ where: { slug } }) : 0;
  if (!known) return;
  const id = { day: today(), kind, key };
  await db.stat.upsert({ where: { day_kind_key: id }, create: { ...id, count: 1 }, update: { count: { increment: 1 } } }).catch(() => {});
};

export const analytics = async (_req: Request, res: Response) => {
  const since = today(29);
  const [stats, products, orders] = await Promise.all([
    db.stat.findMany({ where: { day: { gte: since } } }),
    db.product.findMany({ select: { slug: true, name: true, variants: { select: { id: true } } } }),
    db.order.count({ where: { createdAt: { gte: new Date(`${since}T00:00:00+05:30`) }, status: { not: "CANCELLED" } } }),
  ]);
  const rows = products.map((p) => ({ name: p.name, slug: p.slug, views: 0, carts: 0 }));
  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  const byVariant = new Map(products.flatMap((p) => p.variants.map((v) => [v.id, bySlug.get(p.slug)!] as const)));
  let views = 0, carts = 0, checkouts = 0;
  for (const s of stats) {
    if (s.kind === "cart") { carts += s.count; const r = byVariant.get(s.key); if (r) r.carts += s.count; continue; }
    views += s.count;
    if (s.key === "/checkout") checkouts += s.count;
    const r = s.key.startsWith("/products/") ? bySlug.get(s.key.slice(10)) : undefined; if (r) r.views += s.count;
  }
  res.json({ views, carts, checkouts, orders, products: rows.filter((r) => r.views || r.carts).sort((a, b) => b.views - a.views || b.carts - a.carts).slice(0, 15) });
};
