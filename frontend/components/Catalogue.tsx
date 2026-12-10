"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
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

  // Filter drawer: lock page scroll and close on Escape.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", key); };
  }, [open]);

  const filters = Number(inStock) + Number(featured) + Number(max !== null);
  const reset = () => { setQ(""); setInStock(false); setFeatured(false); setMax(null); };
  const tab = (on: boolean) => `inline-flex min-h-10 shrink-0 items-center whitespace-nowrap border px-5 text-xs uppercase tracking-[0.14em] transition-colors duration-300 ${on ? "border-forest bg-forest text-ivory" : "border-line bg-ivory hover:border-forest"}`;

  return (
    <div className="wrap pb-20">
      <nav aria-label="Categories" className="-mx-4 flex gap-2 overflow-x-auto border-y border-line px-4 py-3 [scrollbar-width:none] min-[400px]:-mx-5 min-[400px]:px-5 lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden">
        <Link href="/shop" className={tab(!active)}>All</Link>
        {categories.map((c) => <Link key={c.slug} href={`/categories/${c.slug}`} className={tab(active === c.slug)}>{c.name}</Link>)}
      </nav>

      <div className="flex flex-wrap items-center gap-3 py-4">
        <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="inline-flex min-h-11 items-center gap-2 border border-line bg-white px-4 text-sm transition-colors duration-300 hover:border-forest">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden><path d="M1 4h14M3.5 8h9M6 12h4" /></svg>
          Filters{filters > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-forest text-[0.65rem] text-ivory">{filters}</span>}
        </button>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" className="field order-last !py-2.5 sm:order-none sm:!w-72" />
        <label className="ml-auto flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden min-[360px]:inline">Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort products" className="field !w-auto min-w-0 max-w-[11.5rem] !py-2.5 !text-sm">
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      <p className="mb-3 text-xs text-ink/70" aria-live="polite">{list.length} {list.length === 1 ? "product" : "products"}</p>

      {list.length ? (
        <div className="grid grid-flow-row-dense grid-cols-2 gap-px p-px md:grid-cols-3 lg:grid-cols-4">
          {!active && list.length > 8 && (
            // Editorial tile inside the grid, spanning two cards.
            <div data-reveal className="relative col-span-2 col-start-3 row-span-1 row-start-1 hidden min-h-80 overflow-hidden lg:block">
              <Image src="/images/brand/story.webp" alt="Naturebliss handmade soaps arranged for an order" fill sizes="50vw" className="object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6 text-ivory">
                <p className="eyebrow !text-gold">Our story</p>
                <p className="mt-1 font-serif text-3xl">Handmade with care</p>
              </div>
            </div>
          )}
          {list.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
        </div>
      ) : (
        <div className="border border-line px-4 py-20 text-center">
          <p className="font-serif text-2xl">{products.length ? "No products match your search" : "No products here yet"}</p>
          {products.length > 0 && <button type="button" onClick={reset} className="btn btn-outline mt-5">Clear filters</button>}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50">
          <div className="animate-fade absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} aria-hidden />
          <div role="dialog" aria-modal="true" aria-label="Filters"
            className="animate-slide-right absolute inset-y-0 right-0 flex w-[min(22rem,88vw)] flex-col gap-7 overflow-y-auto bg-ivory p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl">Filters</h2>
              <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close filters" className="-mr-2.5 inline-flex size-11 items-center justify-center transition-colors hover:text-moss">
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M4 4l12 12M16 4L4 16" /></svg>
              </button>
            </div>
            <fieldset className="text-sm">
              <legend className="eyebrow mb-2">Show</legend>
              <label className="flex min-h-11 cursor-pointer items-center gap-3"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="size-4 accent-forest" /> In stock only</label>
              <label className="flex min-h-11 cursor-pointer items-center gap-3"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="size-4 accent-forest" /> Featured products</label>
            </fieldset>
            {top > low && (
              <label className="text-sm">
                <span className="eyebrow mb-3 block">Maximum price: {inr(max ?? top)}</span>
                <input type="range" min={low} max={top} step={10} value={max ?? top} onChange={(e) => setMax(Number(e.target.value) >= top ? null : Number(e.target.value))} className="h-10 w-full accent-forest" />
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
