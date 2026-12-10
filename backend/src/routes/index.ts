import { Router } from "express";
import { cart, categories, product, products, settings } from "../controllers/catalog.controller";
import { createOrder, getOrder } from "../controllers/order.controller";
import { orderLimit } from "../middleware/rateLimit";

export const router = Router();
router.get("/health", (_req, res) => { res.json({ ok: true }); });
router.get("/categories", categories);
router.get("/products", products);
router.get("/products/:slug", product);
router.get("/settings", settings);
router.get("/cart", cart);
router.post("/orders", orderLimit, createOrder);
router.get("/orders/:orderNumber", getOrder);
