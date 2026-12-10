"use client";
import { useEffect, useState } from "react";
import { OrderTable, State, Title, type OrderRow } from "@/components/admin/ui";
import { label, useApi } from "@/lib/admin";

const STATUSES = ["PENDING_CONFIRMATION", "CONFIRMED", "PROCESSING", "DISPATCHED", "DELIVERED", "CANCELLED"];

export default function Orders() {
  const [f, setF] = useState({ q: "", status: "", from: "", to: "", page: "1" });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setF((v) => ({ ...v, status: new URLSearchParams(location.search).get("status") ?? "" }));
    setReady(true);
  }, []);
  const { data, error, reload } = useApi<{ orders: OrderRow[]; count: number; page: number; pages: number }>(ready ? `/orders?${new URLSearchParams(f)}` : null);
  const set = (key: keyof typeof f, value: string) => setF({ ...f, page: "1", [key]: value });
  const input = "field mt-1 h-11 min-w-0 !py-2 text-sm";
  return (
    <>
      <Title action={
        <div className="flex gap-2">
          <a className="btn btn-outline !px-4 !py-2" href={`/api/admin/orders/export?${new URLSearchParams(f)}`}>Export to Excel</a>
          <button className="btn btn-outline !px-4 !py-2" onClick={reload}>Refresh</button>
        </div>
      }>Orders</Title>
      <div className="mb-4 grid grid-cols-2 gap-3 text-xs lg:grid-cols-[2fr_1.4fr_1fr_1fr]">
        <label className="col-span-2 block lg:col-span-1">Search
          <input type="search" placeholder="Order ID, name or phone" className={input} value={f.q} onChange={(e) => set("q", e.target.value)} />
        </label>
        <label className="col-span-2 block lg:col-span-1">Status
          <select className={input} value={f.status} onChange={(e) => set("status", e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
          </select>
        </label>
        <label className="block min-w-0">From<input type="date" className={input} value={f.from} onChange={(e) => set("from", e.target.value)} /></label>
        <label className="block min-w-0">To<input type="date" className={input} value={f.to} onChange={(e) => set("to", e.target.value)} /></label>
      </div>
      <State error={error} loading={!data} />
      {data && (
        <>
          <OrderTable orders={data.orders} />
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            <span>{data.count} orders · page {data.page} of {data.pages}</span>
            <button className="underline disabled:opacity-40" disabled={data.page <= 1} onClick={() => setF({ ...f, page: String(data.page - 1) })}>Previous</button>
            <button className="underline disabled:opacity-40" disabled={data.page >= data.pages} onClick={() => setF({ ...f, page: String(data.page + 1) })}>Next</button>
          </div>
        </>
      )}
    </>
  );
}
