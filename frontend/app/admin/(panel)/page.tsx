"use client";
import Link from "next/link";
import { card, OrderTable, State, Title, type OrderRow } from "@/components/admin/ui";
import { useApi } from "@/lib/admin";
import { inr } from "@/lib/site";

type Data = { products: number; active: number; outOfStock: number; orders: number; pending: number; confirmed: number; sales: number; received: number; recent: OrderRow[] };

export default function Dashboard() {
  const { data: d, error } = useApi<Data>("/dashboard");
  if (!d) return <State error={error} loading />;
  const stats: [string, string | number, string?][] = [
    ["Pending orders", d.pending, "/admin/orders?status=PENDING_CONFIRMATION"],
    ["Confirmed orders", d.confirmed, "/admin/orders?status=CONFIRMED"],
    ["Total orders", d.orders, "/admin/orders"],
    ["Confirmed sales", inr(d.sales)], ["Payments received", inr(d.received)],
    ["Total products", d.products, "/admin/products"], ["Active products", d.active], ["Out of stock", d.outOfStock],
  ];
  return (
    <>
      <Title>Dashboard</Title>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(([name, value, href]) => {
          const body = <><p className="eyebrow !tracking-[0.14em]">{name}</p><p className="mt-auto pt-2 font-serif text-3xl text-forest">{value}</p></>;
          return href ? <Link key={name} href={href} className={`${card} flex flex-col !p-4 hover:border-gold`}>{body}</Link> : <div key={name} className={`${card} flex flex-col !p-4`}>{body}</div>;
        })}
      </div>
      <p className="mt-2 text-xs text-ink/60">Sales count product subtotals of confirmed, processing, dispatched and delivered orders (not refunded). Delivery charges are excluded.</p>
      <h2 className="mb-3 mt-8 text-2xl">Recent orders</h2>
      <OrderTable orders={d.recent} />
    </>
  );
}
