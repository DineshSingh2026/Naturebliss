import type { Request, Response } from "express";
import { db } from "../db";
import { audit } from "../middleware/auth";
import { HttpError } from "../middleware/error";
import { categorySchema, parse, productSchema } from "../validators/admin.validator";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "item";

// Slugs are fixed once created so links and the initial seed stay stable.
async function freeSlug(name: string, taken: (slug: string) => Promise<unknown>) {
  const base = slugify(name);
  let slug = base;
  for (let n = 2; await taken(slug); n++) slug = `${base}-${n}`;
  return slug;
}

const include = {
  category: { select: { name: true } },
  images: { orderBy: { sortOrder: "asc" as const } },
  variants: { where: { active: true }, include: { inventory: true }, orderBy: { createdAt: "asc" as const } },
};

export const listProducts = async (_req: Request, res: Response) => {
  res.json(await db.product.findMany({ include, orderBy: { sortOrder: "asc" } }));
};

export const getProduct = async (req: Request, res: Response) => {
  const p = await db.product.findUnique({ where: { id: String(req.params.id) }, include });
  if (!p) throw new HttpError(404, "Product not found.");
  res.json(p);
};

export const saveProduct = async (req: Request, res: Response) => {
  const { images, variants, ...data } = parse(productSchema, req.body);
  const id = req.params.id ? String(req.params.id) : null;
  if (!(await db.category.findUnique({ where: { id: data.categoryId } }))) throw new HttpError(400, "Choose a category.");

  const saved = await db.$transaction(async (tx) => {
    let productId = id;
    if (productId) {
      await tx.product.update({ where: { id: productId }, data });
    } else {
      const slug = await freeSlug(data.name, (s) => tx.product.findUnique({ where: { slug: s } }));
      const last = await tx.product.aggregate({ _max: { sortOrder: true } });
      productId = (await tx.product.create({ data: { ...data, slug, sortOrder: (last._max.sortOrder ?? 0) + 1 } })).id;
    }
    await tx.productImage.deleteMany({ where: { productId } });
    await tx.productImage.createMany({ data: images.map((i, n) => ({ productId: productId!, url: i.url, alt: i.alt || data.name, sortOrder: n })) });

    // Removed variants are deactivated, not deleted, so order history keeps its link.
    await tx.productVariant.updateMany({ where: { productId, id: { notIn: variants.flatMap((v) => v.id ?? []) } }, data: { active: false } });
    for (const { id: vid, inStock, quantity, ...v } of variants) {
      const inventory = { inStock, quantity };
      if (vid) {
        if (!(await tx.productVariant.findFirst({ where: { id: vid, productId } }))) throw new HttpError(400, "Unknown variant.");
        await tx.productVariant.update({ where: { id: vid }, data: { ...v, inventory: { upsert: { create: inventory, update: inventory } } } });
      } else {
        await tx.productVariant.create({ data: { ...v, productId, inventory: { create: inventory } } });
      }
    }
    return productId;
  });
  await audit(res, id ? "update" : "create", "product", saved);
  res.status(id ? 200 : 201).json({ id: saved });
};

export const setArchived = (archived: boolean) => async (req: Request, res: Response) => {
  const id = String(req.params.id);
  await db.product.update({ where: { id }, data: { deletedAt: archived ? new Date() : null } });
  await audit(res, archived ? "archive" : "restore", "product", id);
  res.json({ ok: true });
};

export const listCategories = async (_req: Request, res: Response) => {
  res.json(await db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: { where: { deletedAt: null } } } } } }));
};

export const saveCategory = async (req: Request, res: Response) => {
  const data = parse(categorySchema, req.body);
  const id = req.params.id ? String(req.params.id) : null;
  const c = id
    ? await db.category.update({ where: { id }, data })
    : await db.category.create({ data: { ...data, slug: await freeSlug(data.name, (s) => db.category.findUnique({ where: { slug: s } })) } });
  await audit(res, id ? "update" : "create", "category", c.id);
  res.status(id ? 200 : 201).json({ id: c.id });
};
