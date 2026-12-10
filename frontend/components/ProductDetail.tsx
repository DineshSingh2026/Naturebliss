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
    <div className="wrap grid gap-8 py-6 lg:grid-cols-[1fr_1.35fr_1fr] lg:gap-10 lg:py-10">
      <div className="order-2 lg:order-1">
        <p className="eyebrow">{p.category.name}</p>
        <h1 className="mt-3 text-4xl leading-tight lg:text-5xl">{p.name}</h1>
        {v.size && <p className="mt-3 text-sm text-ink/70">Size: {v.size}</p>}
        <p className="mt-5 text-2xl font-medium text-forest">{inr(v.price)}</p>
        <p className="text-xs text-ink/70">{v.available ? "Available to order" : "Currently out of stock"} · Delivery charges confirmed on WhatsApp</p>

        {p.variants.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {p.variants.map((x) => (
              <button key={x.id} type="button" onClick={() => setVariantId(x.id)} aria-pressed={x.id === variantId}
                className={`border px-4 py-2 text-sm ${x.id === variantId ? "border-forest bg-forest text-ivory" : "border-line"}`}>
                {x.name ?? x.size}
              </button>
            ))}
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <div className="flex items-center border border-line bg-white">
            <button type="button" className="px-4 py-3" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span className="w-6 text-center text-sm" aria-live="polite">{qty}</span>
            <button type="button" className="px-4 py-3" aria-label="Increase quantity" onClick={() => setQty(Math.min(20, qty + 1))}>+</button>
          </div>
          <AddToCart variantId={v.id} quantity={qty} available={v.available} className="btn flex-1 !px-3" />
        </div>
        <a href={ask} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-3 w-full">Ask on WhatsApp</a>
      </div>

      <div className="order-1 lg:order-2">
        <div className="relative aspect-square overflow-hidden bg-sand">
          <ProductImage src={p.images[shot]?.url} alt={p.images[shot]?.alt} name={p.name} sizes="(min-width:1024px) 42vw, 100vw" priority />
        </div>
        {p.images.length > 1 && (
          <div className="mt-3 flex justify-center gap-3">
            {p.images.map((img, i) => (
              <button key={img.url} type="button" onClick={() => setShot(i)} aria-label={`Show image ${i + 1}`} aria-pressed={i === shot}
                className={`relative size-20 border-2 ${i === shot ? "border-gold" : "border-transparent"}`}>
                <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="order-3">
        <div className="border-t border-line">
          {sections.map(([title, body], i) => (
            <details key={title} open={i === 0} className="group border-b border-line py-4">
              <summary className="flex cursor-pointer list-none justify-between text-sm font-medium">
                {title}<span className="transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/75">
                {body ?? <>Details will be added soon. <a href={ask} target="_blank" rel="noopener noreferrer" className="underline">Ask us on WhatsApp</a>.</>}
              </p>
            </details>
          ))}
        </div>
        <div className="relative mt-6 aspect-[4/3]">
          <Image src="/images/brand/packaging.webp" alt="Naturebliss orders packed for delivery" fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover" />
        </div>
        <p className="mt-2 text-xs text-ink/70">Packed securely and delivered across India.</p>
      </div>
    </div>
  );
}
