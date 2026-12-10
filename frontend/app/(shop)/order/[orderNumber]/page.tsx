import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import OrderActions from "@/components/OrderActions";
import { getOrder } from "@/lib/api";
import { inr, SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function OrderPage({ params, searchParams }:
  { params: Promise<{ orderNumber: string }>; searchParams: Promise<{ key?: string }> }) {
  const [{ orderNumber }, { key }] = await Promise.all([params, searchParams]);
  const order = typeof key === "string" ? await getOrder(orderNumber, key) : null;
  if (!order) notFound();
  const pending = order.status === "PENDING_CONFIRMATION";

  return (
    <div className="hero-in wrap max-w-2xl py-12 text-center sm:py-16">
      <p className="eyebrow">Order reference</p>
      <h1 className="mt-2 break-words text-4xl">{order.orderNumber}</h1>
      <p className="mx-auto mt-3 inline-block bg-sand px-4 py-1.5 text-sm">
        Status: {pending ? "Pending confirmation" : order.status.toLowerCase().replaceAll("_", " ")}
      </p>
      {pending && (
        <>
          <p className="mt-5 leading-relaxed">Your order is saved. <strong>One more step:</strong> open WhatsApp and press send so we receive it. It is not confirmed until Naturebliss replies, and no payment has been taken.</p>
          <OrderActions url={order.whatsappUrl} message={order.message} />
        </>
      )}
      {order.trackingNumber && <p className="mt-6 bg-mist p-4 text-sm">Sent with {order.courier ?? "courier"} · Tracking number <strong className="break-all">{order.trackingNumber}</strong></p>}
      <div className="mt-10 border border-line bg-white p-4 text-left text-sm sm:p-6">
        {order.items.map((i) => (
          <p key={i.name} className="flex justify-between gap-3 py-1"><span>{i.name}{i.size && ` (${i.size})`} × {i.quantity}</span><span>{inr(i.lineTotal)}</span></p>
        ))}
        <p className="mt-2 flex justify-between border-t border-line pt-3"><span>Subtotal</span><span>{inr(order.subtotal)}</span></p>
        {order.discount > 0 && <p className="flex justify-between text-moss"><span>Discount ({order.couponCode})</span><span>−{inr(order.discount)}</span></p>}
        <p className="flex justify-between"><span>Delivery</span><span>{order.deliveryCharge === null ? "To be confirmed" : inr(order.deliveryCharge)}</span></p>
        <p className="flex justify-between font-medium"><span>Grand total</span><span>{order.total === null ? "To be confirmed" : inr(order.total)}</span></p>
        <p className="mt-3 text-ink/70">Payment preference: {order.payment === "COD" ? "Cash on Delivery" : "Direct payment"}</p>
      </div>
      <p className="mt-6 text-sm text-ink/70">
        WhatsApp not opening? Message us at +{SITE.whatsapp} or email <a className="underline" href={`mailto:${SITE.email}`}>{SITE.email}</a> and quote your order reference. Bookmark this page to return to it.
      </p>
      <Link href="/shop" className="mt-4 inline-flex min-h-10 items-center text-sm underline underline-offset-4">Continue shopping</Link>
    </div>
  );
}
