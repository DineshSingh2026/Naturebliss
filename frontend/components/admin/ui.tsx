"use client";
import Link from "next/link";
import { useState } from "react";
import { api, label, when } from "@/lib/admin";
import { inr } from "@/lib/site";

export const card = "border border-line bg-white p-5";

export function Title({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">{children}</h1>{action}</div>;
}

export function State({ error, loading }: { error?: string; loading?: boolean }) {
  if (error) return <p role="alert" className="border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</p>;
  return loading ? <p role="status" className="py-8 text-sm">Loading…</p> : null;
}

const TONE: Record<string, string> = {
  PENDING_CONFIRMATION: "bg-amber-100 text-amber-900", CANCELLED: "bg-red-100 text-red-800",
  DELIVERED: "bg-forest text-ivory", PAID: "bg-forest text-ivory", COD_COLLECTED: "bg-forest text-ivory",
};
export const Badge = ({ value }: { value: string }) =>
  <span className={`inline-block whitespace-nowrap px-2 py-0.5 text-xs ${TONE[value] ?? "bg-mist text-forest"}`}>{label(value)}</span>;

export type OrderRow = { id: string; orderNumber: string; customerName: string; customerPhone: string; subtotal: string; status: string; paymentStatus: string; createdAt: string;
  items: { id: string; productName: string; variantName: string | null; size: string | null; quantity: number }[] };

function Items({ items }: { items: OrderRow["items"] }) {
  return (
    <ul className="space-y-0.5">
      {items.map((i) => {
        const extra = [i.variantName, i.size].filter(Boolean).join(", ");
        return <li key={i.id}><span className="font-medium">{i.quantity} ×</span> {i.productName}{extra && <span className="text-ink/60"> ({extra})</span>}</li>;
      })}
    </ul>
  );
}

export function OrderTable({ orders }: { orders: OrderRow[] }) {
  if (!orders.length) return <p className={`${card} text-sm`}>No orders found.</p>;
  const link = (o: OrderRow) => <Link href={`/admin/orders/${o.id}`} className="font-medium underline">{o.orderNumber}</Link>;
  return (
    <>
      {/* Cards on small screens, table when there is room */}
      <ul className="border border-line bg-white md:hidden">
        {orders.map((o) => (
          <li key={o.id} className="space-y-2 border-b border-line p-3 text-sm last:border-0">
            <p className="flex justify-between gap-3">{link(o)}<span className="font-medium">{inr(Number(o.subtotal))}</span></p>
            <p className="break-words">{o.customerName} · {o.customerPhone}</p>
            <div className="bg-sand p-2"><Items items={o.items} /></div>
            <p className="flex flex-wrap items-center gap-2"><Badge value={o.status} /><Badge value={o.paymentStatus} /></p>
            <p className="text-xs text-ink/60">{when(o.createdAt)}</p>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto border border-line bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-sand"><tr>{["Order", "Customer", "Items", "Subtotal", "Status", "Payment", "Date"].map((h) => <th key={h} className="px-3 py-2.5 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-line align-middle last:border-0">
                <td className="whitespace-nowrap px-3 py-2.5">{link(o)}</td>
                <td className="px-3 py-2.5">{o.customerName}<span className="block text-xs text-ink/60">{o.customerPhone}</span></td>
                <td className="min-w-52 px-3 py-2.5"><Items items={o.items} /></td>
                <td className="whitespace-nowrap px-3 py-2.5">{inr(Number(o.subtotal))}</td>
                <td className="px-3 py-2.5"><Badge value={o.status} /></td>
                <td className="px-3 py-2.5"><Badge value={o.paymentStatus} /></td>
                <td className="px-3 py-2.5 text-xs">{when(o.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function Upload({ onDone, children = "Upload image" }: { onDone: (url: string) => void; children?: React.ReactNode }) {
  const [state, setState] = useState("");
  return (
    <span className="inline-block">
      <label className="btn btn-outline !px-4 !py-2">
        {state === "…" ? "Uploading…" : children}
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={state === "…"} onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setState("…");
          try { onDone((await api<{ url: string }>("/media", "POST", file)).url); setState(""); }
          catch (err) { setState((err as Error).message); }
        }} />
      </label>
      {state && state !== "…" && <span role="alert" className="block text-xs text-red-700">{state}</span>}
    </span>
  );
}

export function useSave() {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  async function run(fn: () => Promise<unknown>, done = "Saved") {
    setSaving(true); setMessage(null);
    try { await fn(); setMessage({ ok: true, text: done }); return true; }
    catch (e) { setMessage({ ok: false, text: (e as Error).message }); return false; }
    finally { setSaving(false); }
  }
  const note = message && <p role="status" className={`text-sm ${message.ok ? "text-moss" : "text-red-700"}`}>{message.text}</p>;
  return { saving, run, note };
}
