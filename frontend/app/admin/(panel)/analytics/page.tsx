"use client";
import { card, State, Title } from "@/components/admin/ui";
import { useApi } from "@/lib/admin";

type Data = { views: number; carts: number; checkouts: number; orders: number; products: { name: string; slug: string; views: number; carts: number }[] };

export default function Analytics() {
  const { data, error } = useApi<Data>("/analytics");
  return (
    <>
      <Title>Analytics</Title>
      <p className="-mt-4 mb-6 text-sm text-ink/70">Last 30 days. Anonymous counts only: no cookies, no personal details.</p>
      <State error={error} loading={!data} />
      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {([["Page views", data.views], ["Added to cart", data.carts], ["Checkout visits", data.checkouts], ["Orders", data.orders]] as const).map(([name, n]) => (
              <div key={name} className={card}><p className="text-xs text-ink/60">{name}</p><p className="mt-1 font-serif text-3xl">{n.toLocaleString("en-IN")}</p></div>
            ))}
          </div>
          <div className={`${card} mt-4 overflow-x-auto`}>
            <h2 className="mb-3 text-xl">Most viewed products</h2>
            {data.products.length === 0 ? <p className="text-sm">No product views yet.</p> : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line"><tr><th className="py-2 pr-3 font-medium">Product</th><th className="px-3 text-right font-medium">Views</th><th className="pl-3 text-right font-medium">Added to cart</th></tr></thead>
                <tbody>
                  {data.products.map((p) => (
                    <tr key={p.slug} className="border-b border-line last:border-0"><td className="py-2 pr-3">{p.name}</td><td className="px-3 text-right tabular-nums">{p.views}</td><td className="pl-3 text-right tabular-nums">{p.carts}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </>
  );
}
