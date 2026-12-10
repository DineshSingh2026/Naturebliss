// Admin security and management checks against a running local site. Cleans up after itself.
import { PrismaClient } from "@prisma/client";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

const WEB = process.env.WEB_URL ?? "http://localhost:3000";
const db = new PrismaClient();
const check = async (name, fn) => {
  try { await fn(); console.log("ok  ", name); }
  catch (e) { process.exitCode = 1; console.log("FAIL", name, "-", e.message); }
};
const call = (path, { method = "GET", body, cookie, header = true, type = "application/json" } = {}) =>
  fetch(`${WEB}/api/admin${path}`, {
    method, redirect: "manual",
    headers: { ...(header && { "X-Admin": "1" }), ...(cookie && { Cookie: cookie }), ...(body !== undefined && { "Content-Type": type }) },
    body: body === undefined ? undefined : Buffer.isBuffer(body) ? body : JSON.stringify(body),
  });
const login = async (email, password) => (await call("/login", { method: "POST", body: { email, password } }));
const stamp = Date.now();
const made = { users: [], products: [], media: [], orders: [], coupons: [] };
let owner, staff;

try {
  await check("API and admin pages are closed without a session", async () => {
    for (const p of ["/dashboard", "/orders", "/products", "/settings", "/users", "/audit"]) assert.equal((await call(p)).status, 401, p);
    assert.equal((await call("/products", { method: "POST", body: {} })).status, 401);
    const page = await fetch(`${WEB}/admin`, { redirect: "manual" });
    assert.ok([307, 308].includes(page.status) || (await page.text()).includes("/admin/login"), "admin not redirected");
  });
  await check("wrong password and missing header rejected", async () => {
    assert.equal((await login(process.env.ADMIN_EMAIL, "wrong-password-1")).status, 401);
    assert.equal((await call("/login", { method: "POST", header: false, body: {} })).status, 403);
  });
  await check("owner signs in with HttpOnly cookie", async () => {
    const r = await login(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
    assert.equal(r.status, 200);
    const c = r.headers.get("set-cookie");
    assert.match(c, /HttpOnly; SameSite=Strict/);
    owner = c.split(";")[0];
    const page = await fetch(`${WEB}/admin`, { headers: { Cookie: owner }, redirect: "manual" });
    assert.equal(page.status, 200);
    for (const p of ["/admin/orders", "/admin/products", "/admin/products/new", "/admin/categories", "/admin/content", "/admin/team"]) assert.equal((await fetch(WEB + p, { headers: { Cookie: owner } })).status, 200, p);
  });
  await check("staff can see orders but not manage products or settings", async () => {
    const email = `staff${stamp}@example.test`;
    assert.equal((await call("/users", { method: "POST", cookie: owner, body: { email, password: "staff-password-1", role: "STAFF" } })).status, 201);
    made.users.push(email);
    staff = (await login(email, "staff-password-1")).headers.get("set-cookie").split(";")[0];
    assert.equal((await call("/orders", { cookie: staff })).status, 200);
    for (const [p, method] of [["/settings", "GET"], ["/users", "GET"], ["/products", "POST"]]) assert.equal((await call(p, { cookie: staff, method, body: method === "POST" ? {} : undefined })).status, 403, p);
  });

  let imageUrl, productId, variantId, slug;
  await check("image upload accepts real images only", async () => {
    const png = await sharp({ create: { width: 60, height: 60, channels: 3, background: "#8a9a7b" } }).png().toBuffer();
    const r = await call("/media", { method: "POST", cookie: owner, body: png, type: "image/png" });
    assert.equal(r.status, 201);
    imageUrl = (await r.json()).url;
    made.media.push(imageUrl.split("/").pop());
    const served = await fetch(WEB + imageUrl);
    assert.equal(served.headers.get("content-type"), "image/webp");
    assert.equal((await fetch(`${WEB}/_next/image?url=${encodeURIComponent(imageUrl)}&w=640&q=75`)).status, 200, "optimised upload");
    assert.equal((await call("/media", { method: "POST", cookie: owner, body: Buffer.from("not an image"), type: "image/png" })).status, 400);
  });
  await check("create and edit a product; it appears on the website", async () => {
    const [category] = await (await call("/categories", { cookie: owner })).json();
    const body = { name: `Smoke Product ${stamp}`, categoryId: category.id, description: "Test product", ingredients: "", benefits: "", directions: "", featured: false, favourite: false, published: true,
      images: [{ url: imageUrl, alt: "" }], variants: [{ name: "", size: "10 ml", price: 99.5, inStock: true, quantity: 3 }] };
    assert.equal((await call("/products", { method: "POST", cookie: owner, body: { ...body, variants: [] } })).status, 400);
    const r = await call("/products", { method: "POST", cookie: owner, body });
    assert.equal(r.status, 201, await r.clone().text());
    productId = (await r.json()).id;
    made.products.push(productId);
    const saved = await (await call(`/products/${productId}`, { cookie: owner })).json();
    slug = saved.slug; variantId = saved.variants[0].id;
    assert.equal((await call(`/products/${productId}`, { method: "PUT", cookie: owner, body: { ...body, variants: [{ ...body.variants[0], id: variantId, price: 120 }] } })).status, 200);
    const pub = await (await fetch(`${WEB}/api/products/${slug}`)).json();
    assert.equal(pub.variants[0].price, 120);
    assert.equal((await fetch(`${WEB}/products/${slug}`)).status, 200);
  });
  await check("order confirm deducts stock once, cancel restores it; sales count confirmed only", async () => {
    const before = await (await call("/dashboard", { cookie: owner })).json();
    const customer = { name: "Admin Smoke", phone: "9000000002", email: "", house: "1", street: "Test Street", city: "Hyderabad", state: "Telangana", pincode: "500002", notes: "", payment: "COD" };
    const placed = await (await fetch(`${WEB}/api/orders`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idempotencyKey: randomUUID(), customer, items: [{ variantId, quantity: 2 }], expectedSubtotal: 240 }) })).json();
    const o = await db.order.findUnique({ where: { orderNumber: placed.orderNumber } });
    assert.equal((await (await call("/dashboard", { cookie: owner })).json()).sales, before.sales);
    const qty = async () => (await db.inventory.findUnique({ where: { variantId } })).quantity;
    const set = (status) => call(`/orders/${o.id}`, { method: "PUT", cookie: staff, body: { status, paymentStatus: "COD_PENDING", deliveryCharge: 50 } });
    assert.equal((await set("CONFIRMED")).status, 200);
    assert.equal((await set("DISPATCHED")).status, 200);
    assert.equal(await qty(), 1);
    assert.equal((await (await call("/dashboard", { cookie: owner })).json()).sales, before.sales + 240);
    assert.equal(Number((await db.order.findUnique({ where: { id: o.id } })).total), 290);
    assert.equal((await set("CANCELLED")).status, 200);
    assert.equal(await qty(), 3);
    assert.equal((await (await call(`/orders?q=${placed.orderNumber}&status=CANCELLED`, { cookie: owner })).json()).count, 1);
  });
  await check("coupon, delivery rules, tracking and export", async () => {
    const old = await (await call("/settings", { cookie: owner })).json();
    const code = `SMOKE${stamp % 1e9}`;
    const coupon = { code, type: "PERCENT", value: 10, minSubtotal: 100, maxUses: 1, expiresAt: null, active: true };
    assert.equal((await call("/coupons", { method: "POST", cookie: staff, body: coupon })).status, 403);
    const saved = await call("/coupons", { method: "POST", cookie: owner, body: coupon });
    assert.equal(saved.status, 201, await saved.clone().text());
    made.coupons.push((await saved.json()).id);
    try {
      assert.equal((await call("/settings", { method: "PUT", cookie: owner, body: { deliveryCharge: "80", deliveryByState: "Telangana=40", freeDeliveryAbove: "1000" } })).status, 200);
      const customer = { name: "=Admin Smoke", phone: "9000000002", email: "", house: "1", street: "Test Street", city: "Hyderabad", state: "Telangana", pincode: "500002", notes: "", payment: "COD" };
      const order = (extra) => fetch(`${WEB}/api/orders`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idempotencyKey: randomUUID(), customer, items: [{ variantId, quantity: 1 }], expectedSubtotal: 120, ...extra }) });
      const placed = await (await order({ couponCode: code.toLowerCase() })).json();
      const o = await db.order.findUnique({ where: { orderNumber: placed.orderNumber } });
      assert.deepEqual([Number(o.discount), Number(o.deliveryCharge), Number(o.total)], [12, 40, 148]);
      assert.equal((await order({ couponCode: code })).status, 409, "coupon used up");
      assert.equal((await call(`/orders/${o.id}`, { method: "PUT", cookie: staff, body: { status: "CONFIRMED", paymentStatus: "NOT_PAID", deliveryCharge: 40, courier: "DTDC", trackingNumber: "T123" } })).status, 200);
      const view = await (await fetch(`${WEB}/api/orders/${placed.orderNumber}?key=${placed.key}`)).json();
      assert.equal(view.trackingNumber, "T123");
      assert.equal(view.total, 148);
      assert.equal((await call("/orders/export", { cookie: staff })).status, 403);
      const csv = await (await call(`/orders/export?q=${placed.orderNumber}`, { cookie: owner })).text();
      assert.ok(csv.includes(placed.orderNumber) && csv.includes(`"'=Admin Smoke"`), "csv rows and formula guard");
      assert.equal((await fetch(`${WEB}/admin/orders/${o.id}/print`, { headers: { Cookie: owner } })).status, 200);
    } finally {
      await call("/settings", { method: "PUT", cookie: owner, body: { deliveryCharge: old.deliveryCharge, deliveryByState: old.deliveryByState, freeDeliveryAbove: old.freeDeliveryAbove } });
    }
  });
  await check("reviews stay hidden until approved", async () => {
    const url = `${WEB}/api/products/${slug}/reviews`;
    const post = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: "Smoke", rating: 4, text: "Test review text" }) });
    assert.equal(post.status, 201);
    assert.equal((await (await fetch(url)).json()).length, 0);
    const [r] = (await (await call("/reviews", { cookie: owner })).json()).filter((x) => x.productId === productId);
    assert.equal((await call(`/reviews/${r.id}`, { method: "PUT", cookie: owner, body: { status: "APPROVED" } })).status, 200);
    assert.equal((await (await fetch(url)).json()).length, 1);
  });
  await check("analytics counts real pages only; new admin pages load", async () => {
    const send = (key) => fetch(`${WEB}/api/track`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "view", key }) });
    assert.equal((await send(`/products/${slug}`)).status, 204);
    assert.equal((await send(`/junk-${stamp}`)).status, 204);
    await new Promise((r) => setTimeout(r, 400));
    assert.equal(await db.stat.count({ where: { key: `/junk-${stamp}` } }), 0);
    assert.equal(await db.stat.count({ where: { key: `/products/${slug}` } }), 1);
    assert.equal((await call("/analytics", { cookie: owner })).status, 200);
    for (const p of ["/admin/coupons", "/admin/reviews", "/admin/analytics"]) assert.equal((await fetch(WEB + p, { headers: { Cookie: owner } })).status, 200, p);
  });
  await check("archive hides the product", async () => {
    assert.equal((await call(`/products/${productId}`, { method: "DELETE", cookie: owner })).status, 200);
    assert.equal((await fetch(`${WEB}/api/products/${slug}`)).status, 404);
  });
  await check("settings save and reach the website", async () => {
    const old = await (await call("/settings", { cookie: owner })).json();
    assert.equal((await call("/settings", { method: "PUT", cookie: owner, body: { promoText: `Promo ${stamp}` } })).status, 200);
    assert.ok((await (await fetch(WEB)).text()).includes(`Promo ${stamp}`));
    await call("/settings", { method: "PUT", cookie: owner, body: { promoText: old.promoText } });
  });
  await check("sign out ends the session", async () => {
    assert.equal((await call("/logout", { method: "POST", cookie: staff })).status, 200);
    assert.equal((await call("/orders", { cookie: staff })).status, 401);
  });
} finally {
  const c = await db.customer.findUnique({ where: { phone: "9000000002" } });
  if (c) {
    await db.order.deleteMany({ where: { customerId: c.id } });
    await db.address.deleteMany({ where: { customerId: c.id } });
    await db.customer.delete({ where: { id: c.id } });
  }
  await db.coupon.deleteMany({ where: { id: { in: made.coupons } } });
  await db.stat.deleteMany({ where: { key: { contains: String(stamp) } } });
  await db.product.deleteMany({ where: { id: { in: made.products } } });
  await db.media.deleteMany({ where: { id: { in: made.media } } });
  await db.adminUser.deleteMany({ where: { email: { in: made.users } } });
  await db.$disconnect();
}
