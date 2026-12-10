import type { Request, Response } from "express";
import { HttpError } from "../middleware/error";
import * as catalog from "../services/catalog.service";

export const categories = async (_req: Request, res: Response) => { res.json(await catalog.listCategories()); };
export const products = async (_req: Request, res: Response) => { res.json(await catalog.listProducts()); };
export const settings = async (_req: Request, res: Response) => { res.json(await catalog.getSettings()); };

export const product = async (req: Request, res: Response) => {
  const found = await catalog.findProduct(String(req.params.slug));
  if (!found) throw new HttpError(404, "Product not found.");
  res.json(found);
};

export const cart = async (req: Request, res: Response) => {
  const lines = await catalog.priceCart(String(req.query.ids ?? "").split(",").slice(0, 60));
  const { deliveryCharge, freeDeliveryAbove, deliveryByState, codEnabled } = await catalog.getSettings();
  res.json({ lines, deliveryCharge, freeDeliveryAbove, deliveryByState, codEnabled });
};
