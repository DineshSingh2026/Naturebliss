"use client";
import Link from "next/link";
import { useState } from "react";
import { State, Title } from "@/components/admin/ui";
import { api, useApi } from "@/lib/admin";
import { inr } from "@/lib/site";

type Row = {
  id: string; name: string; published: boolean; featured: boolean; deletedAt: string | null; category: { name: string };
  images: { url: string }[]; variants: { price: string; inventory: { inStock: boolean; quantity: number | null } | null }[];
};

export default function Products() {
  const { data, error, reload } = useApi<Row[]>("/products");
  const [q, setQ] = useState("");
  const [archived, setArchived] = useState(false);
  const list = data?.filter((p) => !!p.deletedAt === archived && `${p.name} ${p.category.name}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Title action={<Link href="/admin/products/new" className="btn !py-2">Add product</Link>}>Products</Title>
      <div className="mb-4 flex flex-wrap items-center gap-4 text-sm">
        <input type="search" aria-label="Search products" placeholder="Search products" className="field !py-2 sm:!w-64" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="flex gap-2"><input type="checkbox" checked={archived} onChange={(e) => setArchived(e.target.checked)} /> Show archived</label>
      </div>
      <State error={error} loading={!data} />
      {list && (
        <ul className="border border-line bg-white">
          {list.length === 0 && <li className="p-4 text-sm">No products found.</li>}
          {list.map((p) => {
            const out = !p.variants.some((v) => v.inventory?.inStock && v.inventory.quantity !== 0);
            return (
              <li key={p.id} className="flex items-center gap-3 border-b border-line p-3 last:border-0">
                {p.images[0]
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={p.images[0].url} alt="" className="size-12 object-cover" />
                  : <span className="flex size-12 items-center justify-center bg-mist text-[0.6rem] text-moss">No photo</span>}
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/products/${p.id}`} className="font-medium underline">{p.name}</Link>
                  <p className="text-xs text-ink/60">
                    {p.category.name} · {p.variants.map((v) => inr(Number(v.price))).join(", ")}
                    {!p.published && " · Hidden"}{out && " · Out of stock"}{p.featured && " · Featured"}
                  </p>
                </div>
                {archived && <button className="text-xs underline" onClick={() => api(`/products/${p.id}/restore`, "POST").then(reload).catch((e) => alert(e.message))}>Restore</button>}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
