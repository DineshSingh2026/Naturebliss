// End-to-end checks against a running site + API. Removes the test orders it creates.
import { PrismaClient } from "@prisma/client";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const WEB = process.env.WEB_URL ?? "http://localhost:3000";
const db = new PrismaClient();
let passed = 0;
const check = async (name, fn) => {
  try { await fn(); passed++; console.log("ok  ", name); }
  catch (e) { process.exitCode = 1; console.log("FAIL", name, "-", e.message); }
};
const get = (p) => fetch(WEB + p);
const post = (body) => fetch(`${WEB}/api/orders`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

const products = await (await get("/api/products")).json();
const [a, b] = products;
const phone = "9000000001";
const customer = { name: "Smoke Test", phone: `+91 ${phone}`, email: "", house: "1", street: "Test Street", city: "Hyderabad", state: "Telangana", pincode: "500002", notes: "", payment: "DIRECT" };
const items = [{ variantId: a.variants[0].id, quantity: 2 }, { variantId: b.variants[0].id, quantity: 1 }];
const subtotal = a.variants[0].price * 2 + b.variants[0].price;
const order = (over = {}) => ({ idempotencyKey: randomUUID(), customer, items, expectedSubtotal: subtotal, ...over });

try {
  await check("all pages and assets respond", async () => {
    const paths = ["/", "/shop", "/shop?q=soap", "/about", "/contact", "/cart", "/checkout", "/sitemap.xml", "/robots.txt", "/images/logo.svg", "/videos/serum.mp4",
      ...(await (await get("/api/categories")).json()).map((c) => `/categories/${c.slug}`),
      ...products.map((p) => `/products/${p.slug}`),
      ...["shipping", "payment", "returns", "privacy", "terms"].map((s) => `/policies/${s}`),
      ...products.flatMap((p) => p.images.map((i) => i.url))];
    for (const p of paths) assert.equal((await get(p)).status, 200, p);
  });
  await check("24 products seeded", () => assert.equal(products.length, 24));
  await check("unknown product is 404", async () => assert.equal((await get("/api/products/nope")).status, 404));
  await check("invalid phone and PIN rejected", async () => {
    for (const bad of [{ phone: "12345" }, { pincode: "12" }, { name: "" }, { payment: "UPI" }]) {
      assert.equal((await post(order({ customer: { ...customer, ...bad } }))).status, 400, JSON.stringify(bad));
    }
  });
  await check("empty cart, bad quantity, unknown item, wrong price rejected", async () => {
    assert.equal((await post(order({ items: [] }))).status, 400);
    assert.equal((await post(order({ items: [{ variantId: a.variants[0].id, quantity: -1 }] }))).status, 400);
    assert.equal((await post(order({ items: [{ variantId: "missing", quantity: 1 }] }))).status, 409);
    assert.equal((await post(order({ expectedSubtotal: 1 }))).status, 409);
  });
  for (const payment of ["DIRECT", "COD"]) {
    await check(`${payment} order saved once, with correct WhatsApp message`, async () => {
      const body = order({ customer: { ...customer, payment } });
      const [r1, r2] = await Promise.all([post(body), post(body)]);
      const one = await r1.json(), two = await r2.json();
      assert.equal(r1.status, 201, JSON.stringify(one));
      assert.equal(one.orderNumber, two.orderNumber);
      assert.equal((await (await post(body)).json()).orderNumber, one.orderNumber);
      const saved = await db.order.findUnique({ where: { orderNumber: one.orderNumber } });
      assert.equal(saved.status, "PENDING_CONFIRMATION");
      assert.equal(saved.paymentStatus, payment === "COD" ? "COD_PENDING" : "NOT_PAID");
      assert.equal(Number(saved.subtotal), subtotal);
      const view = await (await get(`/api/orders/${one.orderNumber}?key=${one.key}`)).json();
      for (const t of ["NATUREBLISS – NEW ORDER", one.orderNumber, phone, a.name, "Grand Total: To Be Confirmed", payment === "COD" ? "Cash on Delivery" : "Direct Payment"]) assert.ok(view.message.includes(t), t);
      assert.ok(view.whatsappUrl.startsWith(`https://wa.me/${process.env.WHATSAPP_NUMBER}?text=`));
      assert.equal((await get(`/order/${one.orderNumber}?key=${one.key}`)).status, 200);
      assert.equal((await get(`/api/orders/${one.orderNumber}?key=wrong`)).status, 404);
    });
  }
} finally {
  const c = await db.customer.findUnique({ where: { phone } });
  if (c) {
    await db.order.deleteMany({ where: { customerId: c.id } });
    await db.address.deleteMany({ where: { customerId: c.id } });
    await db.customer.delete({ where: { id: c.id } });
  }
  await db.$disconnect();
  console.log(`${passed} checks passed`);
}
