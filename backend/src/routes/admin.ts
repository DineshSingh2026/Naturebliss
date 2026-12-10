import express, { Router } from "express";
import rateLimit from "express-rate-limit";
import * as extra from "../controllers/extras.controller";
import * as catalog from "../controllers/admin-catalog.controller";
import * as content from "../controllers/admin-content.controller";
import * as orders from "../controllers/admin-order.controller";
import * as auth from "../controllers/auth.controller";
import { upload } from "../controllers/media.controller";
import { requireAdmin, requireAdminHeader, requireRole } from "../middleware/auth";

export const admin = Router();
admin.use(requireAdminHeader);
admin.post("/login", rateLimit({ windowMs: 15 * 60_000, limit: 10, skipSuccessfulRequests: true, message: { error: "Too many attempts. Try again in 15 minutes." } }), auth.login);
admin.post("/logout", auth.logout);

admin.use(requireAdmin);
const owner = requireRole("OWNER");

// Staff and owner
admin.get("/me", auth.me);
admin.post("/password", auth.changePassword);
admin.get("/dashboard", orders.dashboard);
admin.get("/orders", orders.listOrders);
admin.get("/orders/export", owner, orders.exportOrders);
admin.get("/orders/:id", orders.getOrder);
admin.put("/orders/:id", orders.updateOrder);
admin.get("/products", catalog.listProducts);
admin.get("/products/:id", catalog.getProduct);
admin.get("/categories", catalog.listCategories);

// Owner only
admin.post("/products", owner, catalog.saveProduct);
admin.put("/products/:id", owner, catalog.saveProduct);
admin.delete("/products/:id", owner, catalog.setArchived(true));
admin.post("/products/:id/restore", owner, catalog.setArchived(false));
admin.post("/categories", owner, catalog.saveCategory);
admin.put("/categories/:id", owner, catalog.saveCategory);
admin.post("/media", owner, express.raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: "8mb" }), upload);
admin.get("/settings", owner, content.readSettings);
admin.put("/settings", owner, content.saveSettings);
admin.get("/users", owner, auth.listUsers);
admin.post("/users", owner, auth.createUser);
admin.delete("/users/:id", owner, auth.deleteUser);
admin.get("/audit", owner, content.auditLog);
admin.get("/coupons", owner, extra.listCoupons);
admin.post("/coupons", owner, extra.saveCoupon);
admin.put("/coupons/:id", owner, extra.saveCoupon);
admin.get("/reviews", owner, extra.allReviews);
admin.put("/reviews/:id", owner, extra.moderateReview);
admin.get("/analytics", owner, extra.analytics);
