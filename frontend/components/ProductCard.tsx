import Image from "next/image";
import Link from "next/link";
import { inr } from "@/lib/site";
import type { Product } from "@/lib/types";
import { AddToCart } from "./cart";
import ProductImage from "./ProductImage";

export default function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const v = p.variants.find((x) => x.available) ?? p.variants[0];
  const second = p.images[1];
  return (
    <article data-reveal style={{ "--d": `${(index % 4) * 70}ms` } as React.CSSProperties}
      className="group relative flex h-full min-w-0 flex-col bg-ivory outline outline-1 outline-line transition-shadow duration-500 hover:z-[1] hover:shadow-[0_24px_50px_-30px_rgb(31_58_45/0.45)]">
      <Link href={`/products/${p.slug}`} className="relative block aspect-square overflow-hidden bg-mist" tabIndex={-1} aria-hidden>
        <div className="absolute inset-0 transition-transform duration-[1200ms] ease-[var(--ease-out-quint)] group-hover:scale-[1.045]">
          <ProductImage src={p.images[0]?.url} alt={p.images[0]?.alt} name={p.name} sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" />
          {second && (
            // Second photo fades in on hover, only on devices that can hover (not downloaded on touch screens).
            <div className="absolute inset-0 hidden opacity-0 transition-opacity duration-700 group-hover:opacity-100 [@media(hover:hover)]:block">
              <Image src={second.url} alt="" fill sizes="(min-width:1024px) 25vw, 33vw" className="object-cover" />
            </div>
          )}
        </div>
        {!v.available && <span className="absolute left-2 top-2 bg-ink/85 px-2 py-1 text-[0.6rem] uppercase tracking-widest text-ivory">Sold out</span>}
      </Link>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="eyebrow !text-[0.58rem] !tracking-[0.2em]">{p.category.name}</p>
        <h3 className="mt-1.5 text-lg leading-tight sm:text-xl">
          <Link href={`/products/${p.slug}`} className="transition-colors duration-300 hover:text-moss after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-gold">{p.name}</Link>
        </h3>
        <p className="mt-1 text-xs text-ink/70">{[v.size, v.name, p.variants.length > 1 && `${p.variants.length} options`].filter(Boolean).join(" · ") || " "}</p>
        <p className="mb-3 mt-auto pt-2 font-medium tracking-wide text-forest">{inr(v.price)}</p>
        <div className="relative z-[2]">
          <AddToCart variantId={v.id} available={v.available} className="btn w-full !px-2 !py-2.5 !tracking-[0.12em]" />
          <Link href={`/products/${p.slug}`} className="mt-1 flex min-h-10 items-center justify-center text-xs underline underline-offset-4 hover:text-moss">View details</Link>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-px p-px md:grid-cols-4">
      {products.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
    </div>
  );
}
