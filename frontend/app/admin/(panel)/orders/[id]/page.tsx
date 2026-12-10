"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { card, State, Title, useSave } from "@/components/admin/ui";
import { api, label, useApi, when } from "@/lib/admin";
import { inr, waLink } from "@/lib/site";

type Order = {
  orderNumber: string; createdAt: string; customerName: string; customerPhone: string; customerEmail: string | null; notes: string | null;
  status: string; paymentStatus: string; paymentPreference: string; subtotal: string; discount: string; couponCode: string | null; courier: string | null; trackingNumber: string | null; deliveryCharge: string | null; total: string | null;
  address: { house: string; street: string; city: string; state: string; pincode: string };
  items: { id: string; productName: string; variantName: string | null; size: string | null; unitPrice: string; quantity: number; lineTotal: string }[];
};

function updates(o: Order): [string, string][] {
  const total = o.total === null ? "" : ` Total: ${inr(Number(o.total))}.`;
  const tracking = o.trackingNumber ? ` Courier: ${o.courier ?? "-"}, tracking number: ${o.trackingNumber}.` : "";
  return [
    ["Confirmed", `your order ${o.orderNumber} is confirmed.${total}`],
    ["Being packed", `your order ${o.orderNumber} is being prepared and packed.`],
    ["Dispatched", `your order ${o.orderNumber} has been dispatched.${tracking}`],
    ["Delivered", `your order ${o.orderNumber} is marked delivered. Thank you! We would love to hear what you think.`],
    ["Cancelled", `your order ${o.orderNumber} has been cancelled. Please message us if you have any questions.`],
  ];
}

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: o, error, reload } = useApi<Order>(`/orders/${id}`);
  const { saving, run, note } = useSave();
  if (!o) return <State error={error} loading />;
  const a = o.address;
  const select = (name: string, value: string, options: string[]) => (
    <select name={name} defaultValue={value} className="field mt-1">{options.map((s) => <option key={s} value={s}>{label(s)}</option>)}</select>
  );
  return (
    <>
      <Title action={<div className="flex items-center gap-3"><Link href={`/admin/orders/${id}/print`} className="btn btn-outline !px-4 !py-2">Invoice & packing slip</Link><Link href="/admin/orders" className="text-sm underline">All orders</Link></div>}>{o.orderNumber}</Title>
      <p className="-mt-4 mb-6 text-sm text-ink/70">Placed {when(o.createdAt)} · Prefers {o.paymentPreference === "COD" ? "Cash on Delivery" : "Direct payment"}</p>
      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <div className={card}>
            <h2 className="mb-3 text-xl">Products</h2>
            {o.items.map((i) => (
              <p key={i.id} className="flex justify-between gap-3 border-b border-line py-2 text-sm">
                <span>{i.productName}{[i.variantName, i.size].some(Boolean) && ` (${[i.variantName, i.size].filter(Boolean).join(", ")})`} · {i.quantity} × {inr(Number(i.unitPrice))}</span>
                <span>{inr(Number(i.lineTotal))}</span>
              </p>
            ))}
            <p className="mt-3 flex justify-between text-sm"><span>Subtotal</span><span>{inr(Number(o.subtotal))}</span></p>
            {Number(o.discount) > 0 && <p className="flex justify-between text-sm"><span>Discount ({o.couponCode})</span><span>−{inr(Number(o.discount))}</span></p>}
            <p className="flex justify-between text-sm"><span>Delivery</span><span>{o.deliveryCharge === null ? "To be confirmed" : inr(Number(o.deliveryCharge))}</span></p>
            <p className="flex justify-between font-medium"><span>Grand total</span><span>{o.total === null ? "To be confirmed" : inr(Number(o.total))}</span></p>
          </div>
          <div className={`${card} text-sm leading-relaxed`}>
            <h2 className="mb-2 text-xl">Customer</h2>
            <p>{o.customerName}<br />{o.customerPhone}{o.customerEmail && <><br />{o.customerEmail}</>}</p>
            <p className="mt-3">{a.house}, {a.street}, {a.city}, {a.state} - {a.pincode}</p>
            {o.notes && <p className="mt-3"><strong>Instructions:</strong> {o.notes}</p>}
            <a className="btn mt-4 !bg-[#1f6b45]" target="_blank" rel="noopener noreferrer" href={waLink(`91${o.customerPhone}`, `Hello ${o.customerName}, this is Naturebliss about your order ${o.orderNumber}.`)}>Message customer</a>
          </div>
          <div className={`${card} text-sm`}>
            <h2 className="mb-1 text-xl">Send an update on WhatsApp</h2>
            <p className="mb-3 text-xs text-ink/60">Opens WhatsApp with the message written. Save the order first so it uses the latest details.</p>
            <div className="flex flex-wrap gap-2">
              {updates(o).map(([title, text]) => (
                <a key={title} className="btn btn-outline !px-3 !py-2" target="_blank" rel="noopener noreferrer" href={waLink(`91${o.customerPhone}`, `Hello ${o.customerName}, ${text}\n\n– Naturebliss`)}>{title}</a>
              ))}
            </div>
          </div>
        </div>
        <form key={o.status + o.paymentStatus + o.deliveryCharge + o.trackingNumber} className={`${card} h-fit space-y-4 text-sm`} onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const charge = String(f.get("deliveryCharge")).trim();
          run(async () => {
            await api(`/orders/${id}`, "PUT", { status: f.get("status"), paymentStatus: f.get("paymentStatus"), deliveryCharge: charge === "" ? null : Number(charge), courier: f.get("courier"), trackingNumber: f.get("trackingNumber") });
            reload();
          });
        }}>
          <h2 className="text-xl">Update order</h2>
          <label className="block">Order status{select("status", o.status, ["PENDING_CONFIRMATION", "CONFIRMED", "PROCESSING", "DISPATCHED", "DELIVERED", "CANCELLED"])}</label>
          <label className="block">Payment status{select("paymentStatus", o.paymentStatus, ["NOT_PAID", "PAYMENT_PENDING", "PAID", "COD_PENDING", "COD_COLLECTED", "REFUNDED"])}</label>
          <label className="block">Delivery charge (₹)<input name="deliveryCharge" type="number" min="0" step="0.01" defaultValue={o.deliveryCharge ?? ""} placeholder="To be confirmed" className="field mt-1" /></label>
          <label className="block">Courier<input name="courier" maxLength={60} defaultValue={o.courier ?? ""} placeholder="e.g. DTDC, India Post" className="field mt-1" /></label>
          <label className="block">Tracking number<input name="trackingNumber" maxLength={80} defaultValue={o.trackingNumber ?? ""} className="field mt-1" /></label>
          {note}
          <button className="btn w-full" disabled={saving}>Save changes</button>
        </form>
      </div>
    </>
  );
}
