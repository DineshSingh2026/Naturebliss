import Link from "next/link";
import { inr } from "@/lib/site";
import type { Product } from "@/lib/types";
import { AddToCart } from "./cart";
import ProductImage from "./ProductImage";

export default function ProductCard({ p }: { p: Product }) {
  const v = p.variants.find((x) => x.available) ?? p.variants[0];
  return (
    <article className="group flex h-full flex-col bg-ivory">
      <Link href={`/products/${p.slug}`} className="relative block aspect-square overflow-hidden" tabIndex={-1} aria-hidden>
        <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
          <ProductImage src={p.images[0]?.url} alt={p.images[0]?.alt} name={p.name} sizes="(min-width:1024px) 25vw, 50vw" />
        </div>
        {!v.available && <span className="absolute left-2 top-2 bg-ink px-2 py-1 text-[0.6rem] uppercase tracking-widest text-ivory">Sold out</span>}
      </Link>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="eyebrow !text-[0.58rem]">{p.category.name}</p>
        <h3 className="mt-1 text-lg leading-tight sm:text-xl"><Link href={`/products/${p.slug}`} className="hover:text-moss">{p.name}</Link></h3>
        <p className="mt-1 text-xs text-ink/70">{[v.size, v.name, p.variants.length > 1 && `${p.variants.length} options`].filter(Boolean).join(" · ") || " "}</p>
        <p className="mb-3 mt-auto pt-2 font-medium text-forest">{inr(v.price)}</p>
        <AddToCart variantId={v.id} available={v.available} className="btn !px-2 !py-2.5 !tracking-[0.12em]" />
        <Link href={`/products/${p.slug}`} className="mt-2 text-center text-xs underline underline-offset-4 hover:text-moss">View details</Link>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-4">
      {products.map((p) => <ProductCard key={p.id} p={p} />)}
    </div>
  );
}
