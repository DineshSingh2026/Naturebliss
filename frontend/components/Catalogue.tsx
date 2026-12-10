"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { inr } from "@/lib/site";
import type { Category, Product } from "@/lib/types";
import ProductCard from "./ProductCard";

const SORTS = { featured: "Featured", "price-asc": "Price: low to high", "price-desc": "Price: high to low", name: "Name A–Z" };
type Sort = keyof typeof SORTS;

export default function Catalogue({ products, categories, active, query = "" }:
  { products: Product[]; categories: Category[]; active?: string; query?: string }) {
  const [q, setQ] = useState(query);
  const [sort, setSort] = useState<Sort>("featured");
  const [inStock, setInStock] = useState(false);
  const [featured, setFeatured] = useState(false);
  const [max, setMax] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

  const price = (p: Product) => p.variants[0].price;
  const top = Math.max(0, ...products.map(price));
  const low = Math.min(top, ...products.map(price));
  const term = q.trim().toLowerCase();
  const list = products
    .filter((p) =>
      (!term || `${p.name} ${p.category.name}`.toLowerCase().includes(term)) &&
      (!inStock || p.variants.some((v) => v.available)) &&
      (!featured || p.featured) &&
      (max === null || price(p) <= max))
    .sort((a, b) =>
      sort === "price-asc" ? price(a) - price(b) :
      sort === "price-desc" ? price(b) - price(a) :
      sort === "name" ? a.name.localeCompare(b.name) :
      Number(b.featured) - Number(a.featured));

  const filters = Number(inStock) + Number(featured) + Number(max !== null);
  const reset = () => { setQ(""); setInStock(false); setFeatured(false); setMax(null); };
  const tab = (on: boolean) => `whitespace-nowrap border px-5 py-2 text-xs tracking-wider transition ${on ? "border-forest bg-forest text-ivory" : "border-line hover:border-forest"}`;

  return (
    <div className="wrap pb-20">
      <nav aria-label="Categories" className="flex gap-2 overflow-x-auto border-y border-line py-3">
        <Link href="/shop" className={tab(!active)}>All</Link>
        {categories.map((c) => <Link key={c.slug} href={`/categories/${c.slug}`} className={tab(active === c.slug)}>{c.name}</Link>)}
      </nav>

      <div className="flex flex-wrap items-center gap-3 py-4">
        <button type="button" onClick={() => setOpen(true)} className="border border-line px-4 py-2.5 text-sm hover:border-forest">
          ☰ Filters{filters > 0 && ` (${filters})`}
        </button>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="field order-last !py-2.5 sm:order-none sm:!w-72" />
        <label className="ml-auto flex items-center gap-2 text-sm">
          Sort
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field !w-auto !py-2.5">
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      <p className="mb-3 text-xs text-ink/70" aria-live="polite">{list.length} {list.length === 1 ? "product" : "products"}</p>

      {list.length ? (
        <div className="grid grid-flow-row-dense grid-cols-2 gap-px border border-line bg-line md:grid-cols-3 lg:grid-cols-4">
          {!active && list.length > 8 && (
            // Editorial tile inside the grid, spanning two cards.
            <div className="relative col-span-2 col-start-3 row-span-1 row-start-1 hidden min-h-80 lg:block">
              <Image src="/images/brand/story.webp" alt="Naturebliss handmade soaps in a basket" fill sizes="50vw" className="object-cover" />
              <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 font-serif text-3xl text-ivory">Handmade with care</p>
            </div>
          )}
          {list.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      ) : (
        <div className="border border-line px-4 py-20 text-center">
          <p className="font-serif text-2xl">{products.length ? "No products match your search" : "No products here yet"}</p>
          {products.length > 0 && <button type="button" onClick={reset} className="btn btn-outline mt-5">Clear filters</button>}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Filters" onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            className="ml-auto flex h-full w-80 max-w-[85vw] flex-col gap-7 bg-ivory p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl">Filters</h2>
              <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close filters" className="text-2xl">×</button>
            </div>
            <fieldset className="space-y-3 text-sm">
              <legend className="eyebrow mb-3">Show</legend>
              <label className="flex gap-3"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="accent-forest" /> In stock only</label>
              <label className="flex gap-3"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-forest" /> Featured products</label>
            </fieldset>
            {top > low && (
              <label className="text-sm">
                <span className="eyebrow mb-3 block">Maximum price: {inr(max ?? top)}</span>
                <input type="range" min={low} max={top} step={10} value={max ?? top} onChange={(e) => setMax(Number(e.target.value) >= top ? null : Number(e.target.value))} className="w-full accent-forest" />
              </label>
            )}
            <div className="mt-auto flex gap-3">
              <button type="button" onClick={reset} className="btn btn-outline flex-1 !px-3">Clear all</button>
              <button type="button" onClick={() => setOpen(false)} className="btn flex-1 !px-3">Show {list.length}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
