"use client";
import Image from "next/image";
import { useState } from "react";
import { inr, waLink } from "@/lib/site";
import type { Product } from "@/lib/types";
import { AddToCart } from "./cart";
import ProductImage from "./ProductImage";

export default function ProductDetail({ p, whatsapp }: { p: Product; whatsapp: string }) {
  const [variantId, setVariantId] = useState((p.variants.find((v) => v.available) ?? p.variants[0]).id);
  const [qty, setQty] = useState(1);
  const [shot, setShot] = useState(0);
  const v = p.variants.find((x) => x.id === variantId) ?? p.variants[0];
  const ask = waLink(whatsapp, `Hello Naturebliss, I would like to know more about ${p.name}.`);
  const sections = [["Description", p.description], ["Ingredients", p.ingredients], ["Benefits", p.benefits], ["How to use", p.directions]] as const;

  return (
    <div className="wrap grid gap-8 py-5 sm:py-6 md:grid-cols-2 md:gap-10 lg:grid-cols-[1fr_1.35fr_1fr] lg:py-10">
      <div className="hero-in order-2 min-w-0 md:sticky md:top-24 md:self-start lg:order-1">
        <p className="eyebrow" style={{ "--i": 0 } as React.CSSProperties}>{p.category.name}</p>
        <h1 className="mt-3 text-[2.15rem] leading-[1.08] sm:text-4xl lg:text-5xl" style={{ "--i": 1 } as React.CSSProperties}>{p.name}</h1>
        <div style={{ "--i": 2 } as React.CSSProperties}>
        {v.size && <p className="mt-3 text-sm text-ink/70">Size: {v.size}</p>}
        <span className="my-5 block h-px w-12 bg-gold" aria-hidden />
        <p className="text-2xl font-medium tracking-wide text-forest">{inr(v.price)}</p>
        <p className="mt-1 flex items-start gap-2 text-xs leading-relaxed text-ink/70">
          <span className={`mt-1 size-1.5 shrink-0 rounded-full ${v.available ? "bg-moss" : "bg-ink/40"}`} aria-hidden />
          <span>{v.available ? "Available to order" : "Currently out of stock"} · Delivery charges confirmed on WhatsApp</span>
        </p>
        </div>

        {p.variants.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-2" style={{ "--i": 3 } as React.CSSProperties}>
            {p.variants.map((x) => (
              <button key={x.id} type="button" onClick={() => setVariantId(x.id)} aria-pressed={x.id === variantId}
                className={`min-h-11 border px-4 text-sm transition-colors duration-300 ${x.id === variantId ? "border-forest bg-forest text-ivory" : "border-line bg-white hover:border-forest"}`}>
                {x.name ?? x.size}
              </button>
            ))}
          </div>
        )}

        <div style={{ "--i": 4 } as React.CSSProperties}>
        <div className="mt-6 flex gap-3">
          <div className="flex shrink-0 items-center border border-line bg-white">
            <button type="button" className="inline-flex size-11 items-center justify-center text-lg transition-colors hover:text-moss disabled:opacity-30" aria-label="Decrease quantity" disabled={qty <= 1} onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">{qty}</span>
            <button type="button" className="inline-flex size-11 items-center justify-center text-lg transition-colors hover:text-moss disabled:opacity-30" aria-label="Increase quantity" disabled={qty >= 20} onClick={() => setQty(Math.min(20, qty + 1))}>+</button>
          </div>
          <AddToCart variantId={v.id} quantity={qty} available={v.available} className="btn min-w-0 flex-1 !px-3" />
        </div>
        <a href={ask} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-3 w-full">Ask on WhatsApp</a>
        </div>
      </div>

      <div className="order-1 min-w-0 lg:order-2">
        <div key={shot} className="animate-fade relative aspect-square overflow-hidden bg-sand">
          <ProductImage src={p.images[shot]?.url} alt={p.images[shot]?.alt} name={p.name} sizes="(min-width:1024px) 42vw, 100vw" priority />
        </div>
        {p.images.length > 1 && (
          <div className="mt-3 flex justify-center gap-3">
            {p.images.map((img, i) => (
              <button key={img.url} type="button" onClick={() => setShot(i)} aria-label={`Show image ${i + 1}`} aria-pressed={i === shot}
                className={`relative size-16 overflow-hidden border-2 transition-[border-color,opacity] duration-300 sm:size-20 ${i === shot ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"}`}>
                <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="order-3 min-w-0 md:col-span-2 md:grid md:grid-cols-2 md:items-start md:gap-10 lg:col-span-1 lg:block">
        <div className="border-t border-line">
          {sections.map(([title, body], i) => (
            <details key={title} open={i === 0} className="group border-b border-line">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-medium tracking-wide transition-colors hover:text-moss">
                {title}<span aria-hidden className="text-lg font-light text-gold transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="animate-drop pb-5 whitespace-pre-line text-sm leading-relaxed text-ink/75">
                {body ?? <>Details will be added soon. <a href={ask} target="_blank" rel="noopener noreferrer" className="underline">Ask us on WhatsApp</a>.</>}
              </p>
            </details>
          ))}
        </div>
        <figure data-reveal className="mt-6 md:mt-0 lg:mt-6">
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image src="/images/brand/packaging.webp" alt="Naturebliss orders packed for delivery" fill sizes="(min-width:1024px) 30vw, (min-width:768px) 50vw, 100vw" className="object-cover" />
          </div>
          <figcaption className="mt-2 text-xs text-ink/70">Packed securely and delivered across India.</figcaption>
        </figure>
      </div>
    </div>
  );
}
