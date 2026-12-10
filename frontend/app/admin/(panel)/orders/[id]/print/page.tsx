"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { State } from "@/components/admin/ui";
import { label, useApi, when } from "@/lib/admin";
import { inr } from "@/lib/site";

type Order = {
  orderNumber: string; createdAt: string; customerName: string; customerPhone: string; notes: string | null; paymentPreference: string; paymentStatus: string;
  subtotal: string; discount: string; couponCode: string | null; deliveryCharge: string | null; total: string | null; courier: string | null; trackingNumber: string | null;
  address: { house: string; street: string; city: string; state: string; pincode: string };
  items: { id: string; productName: string; variantName: string | null; size: string | null; unitPrice: string; quantity: number; lineTotal: string }[];
};

export default function Print() {
  const { id } = useParams<{ id: string }>();
  const { data: o, error } = useApi<Order>(`/orders/${id}`);
  const [shop, setShop] = useState<{ email: string; location: string } | null>(null);
  useEffect(() => { fetch("/api/settings").then((r) => r.json()).then(setShop).catch(() => {}); }, []);
  // Browsers use the page title as the suggested file name when saving as PDF.
  useEffect(() => {
    if (!o) return;
    const before = document.title;
    document.title = `${o.customerName} - ${o.orderNumber}`.replace(/[\/:*?"<>|]+/g, " ");
    return () => { document.title = before; };
  }, [o]);
  if (!o) return <State error={error} loading />;
  const a = o.address;
  const name = (i: Order["items"][number]) => `${i.productName}${[i.variantName, i.size].some(Boolean) ? ` (${[i.variantName, i.size].filter(Boolean).join(", ")})` : ""}`;
  const brand = (
    <div className="flex items-center gap-3">
      {/* Plain img so the logo is ready as soon as the print window opens */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/logo/badge.webp" alt="Naturebliss logo" className="size-28 shrink-0" />
      <div>
        <p className="font-serif text-2xl uppercase tracking-[0.1em] text-forest">Naturebliss</p>
        <p className="text-xs">{shop?.location}<br />{shop?.email}</p>
      </div>
    </div>
  );
  const address = <p className="leading-relaxed"><strong>{o.customerName}</strong><br />{a.house}, {a.street}<br />{a.city}, {a.state} - {a.pincode}<br />Phone: {o.customerPhone}</p>;
  const money = (v: string | null) => (v === null ? "To be confirmed" : inr(Number(v)));
  return (
    <div className="text-sm">
      <div className="mb-4 flex gap-3 print:hidden">
        <button className="btn !py-2" onClick={() => window.print()}>Print</button>
        <Link href={`/admin/orders/${id}`} className="btn btn-outline !py-2">Back to order</Link>
      </div>

      <section className="border border-line bg-white p-6 print:border-0 print:p-0">
        <div className="flex flex-wrap justify-between gap-4 border-b border-line pb-4">
          {brand}
          <div className="text-right"><h1 className="text-2xl">Invoice</h1><p>{o.orderNumber}<br />{when(o.createdAt)}</p></div>
        </div>
        <div className="py-4"><p className="mb-1 text-xs uppercase tracking-widest">Billed to</p>{address}</div>
        <table className="w-full text-left">
          <thead className="border-y border-line"><tr><th className="py-2 font-medium">Item</th><th className="px-2 text-right font-medium">Qty</th><th className="px-2 text-right font-medium">Price</th><th className="text-right font-medium">Amount</th></tr></thead>
          <tbody>{o.items.map((i) => <tr key={i.id} className="border-b border-line"><td className="py-2">{name(i)}</td><td className="px-2 text-right">{i.quantity}</td><td className="px-2 text-right">{money(i.unitPrice)}</td><td className="text-right">{money(i.lineTotal)}</td></tr>)}</tbody>
        </table>
        <dl className="ml-auto mt-3 grid w-72 max-w-full grid-cols-2 gap-y-1 text-right">
          <dt>Subtotal</dt><dd>{money(o.subtotal)}</dd>
          {Number(o.discount) > 0 && <><dt>Discount ({o.couponCode})</dt><dd>−{money(o.discount)}</dd></>}
          <dt>Delivery</dt><dd>{money(o.deliveryCharge)}</dd>
          <dt className="font-semibold">Total</dt><dd className="font-semibold">{money(o.total)}</dd>
        </dl>
        <p className="mt-4 text-xs">Payment: {label(o.paymentPreference === "COD" ? "COD" : "DIRECT_PAYMENT")} · {label(o.paymentStatus)}</p>
      </section>

      <section className="mt-6 border border-dashed border-ink/40 bg-white p-6 print:mt-0 print:break-before-page">
        <div className="flex flex-wrap justify-between gap-4 border-b border-line pb-4">
          {brand}
          <div className="text-right"><h2 className="text-2xl">Packing slip</h2><p>{o.orderNumber}</p></div>
        </div>
        <div className="py-4 text-lg"><p className="mb-1 text-xs uppercase tracking-widest">Ship to</p>{address}</div>
        <ul className="border-t border-line">{o.items.map((i) => <li key={i.id} className="border-b border-line py-2">☐ {i.quantity} × {name(i)}</li>)}</ul>
        {o.notes && <p className="mt-3"><strong>Instructions:</strong> {o.notes}</p>}
        {o.trackingNumber && <p className="mt-3">{o.courier ?? "Courier"} · {o.trackingNumber}</p>}
        {o.paymentPreference === "COD" && o.paymentStatus !== "COD_COLLECTED" && <p className="mt-3 font-semibold">{o.total === null ? "Cash on Delivery: amount to be confirmed" : `Cash on Delivery: collect ${money(o.total)}`}</p>}
      </section>
    </div>
  );
}
