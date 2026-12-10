import { Prisma } from "@prisma/client";

export type FullOrder = Prisma.OrderGetPayload<{ include: { items: true; address: true } }>;

const inr = (n: Prisma.Decimal) => "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export function orderMessage(o: FullOrder) {
  const a = o.address;
  return [
    "NATUREBLISS – NEW ORDER", "",
    `Order ID: ${o.orderNumber}`, "",
    "Customer Details:",
    `Name: ${o.customerName}`,
    `Phone: ${o.customerPhone}`,
    `Delivery Address: ${a.house}, ${a.street}, ${a.city}, ${a.state} - ${a.pincode}`, "",
    "Products:",
    "Product Name | Quantity | Unit Price | Total",
    ...o.items.map((i) => {
      const extra = [i.variantName, i.size].filter(Boolean).join(", ");
      return `${i.productName}${extra ? ` (${extra})` : ""} | ${i.quantity} | ${inr(i.unitPrice)} | ${inr(i.lineTotal)}`;
    }), "",
    `Subtotal: ${inr(o.subtotal)}`,
    ...(o.couponCode ? [`Discount (${o.couponCode}): -${inr(o.discount)}`] : []),
    `Delivery Charges: ${o.deliveryCharge === null ? "To Be Confirmed" : inr(o.deliveryCharge)}`,
    `Grand Total: ${o.total === null ? "To Be Confirmed" : inr(o.total)}`, "",
    "Payment Preference:",
    o.paymentPreference === "COD" ? "Cash on Delivery" : "Direct Payment", "",
    `Customer Notes: ${o.notes || "-"}`,
  ].join("\n");
}

export const whatsappUrl = (message: string) =>
  `https://wa.me/${process.env.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
