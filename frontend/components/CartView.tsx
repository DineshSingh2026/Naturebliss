"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { deliveryFor } from "@/lib/pricing";
import { inr } from "@/lib/site";
import type { CartData } from "@/lib/types";
import { useCart } from "./cart";
import ProductImage from "./ProductImage";

// Cart contents with live prices and availability from the backend.
export function useLiveCart() {
  const cart = useCart();
  const [data, setData] = useState<CartData | null>(null);
  const [error, setError] = useState(false);
  const ids = cart.items.map((i) => i.variantId).sort().join(",");

  const refresh = useCallback(async () => {
    setError(false);
    try {
      const res = await fetch(`/api/cart?ids=${encodeURIComponent(ids)}`, { cache: "no-store" });
      if (!res.ok) throw new Error();
      setData(await res.json());
    } catch { setError(true); }
  }, [ids]);
  useEffect(() => { if (cart.ready && ids) refresh(); }, [cart.ready, ids, refresh]);

  const rows = cart.items.map((i) => ({ ...i, line: data?.lines.find((l) => l.variantId === i.variantId) }));
  const loading = !cart.ready || (!!ids && !data && !error);
  const blocked = rows.some((r) => !r.line?.available);
  const subtotal = rows.reduce((s, r) => s + (r.line?.available ? r.line.price * r.quantity : 0), 0);
  return { ...cart, data, rows, loading, error, blocked, subtotal, refresh };
}

export function EmptyCart() {
  return (
    <div className="hero-in py-16 text-center sm:py-24">
      <svg viewBox="0 0 48 48" className="mx-auto mb-5 size-14 text-sage" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden><path d="M10 16h28l-2 26H12zM18 20v-8a6 6 0 0112 0v8" /></svg>
      <p className="font-serif text-3xl">Your cart is empty</p>
      <p className="mt-2 text-sm text-ink/70">Discover our hair, skin and body care.</p>
      <Link href="/shop" className="btn mt-6">Explore collection</Link>
    </div>
  );
}

export function Totals({ subtotal, delivery, discount = 0 }: { subtotal: number; delivery: number | null; discount?: number }) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>
      {discount > 0 && <div className="flex justify-between text-moss"><dt>Discount</dt><dd>−{inr(discount)}</dd></div>}
      <div className="flex justify-between"><dt>Delivery</dt><dd>{delivery === null ? "To be confirmed" : delivery === 0 ? "Free" : inr(delivery)}</dd></div>
      <div className="flex justify-between border-t border-line pt-3 text-base font-medium"><dt>Grand total</dt><dd>{delivery === null ? "To be confirmed" : inr(subtotal - discount + delivery)}</dd></div>
    </dl>
  );
}

export default function CartView() {
  const { rows, loading, error, blocked, subtotal, data, setQty, refresh } = useLiveCart();
  if (loading) return <p className="animate-pulse py-20 text-center text-sm text-ink/70" role="status">Loading your cart…</p>;
  if (!rows.length) return <EmptyCart />;
  if (error) return <div className="py-20 text-center" role="alert"><p>We couldn’t load your cart.</p><button className="btn mt-4" onClick={refresh}>Try again</button></div>;

  return (
    <div className="animate-fade grid gap-8 lg:grid-cols-[1.7fr_1fr] lg:gap-12">
      <ul className="border-t border-line">
        {rows.map(({ variantId, quantity, line }) => (
          <li key={variantId} className="flex gap-3 border-b border-line py-5 sm:gap-5">
            <div className="relative size-20 shrink-0 overflow-hidden bg-mist sm:size-24">
              {line?.image ? <ProductImage src={line.image} name={line.name} sizes="96px" />
                : <svg viewBox="0 0 48 48" className="absolute inset-0 m-auto size-8 text-sage" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden><path d="M24 44V14M24 32C12 30 8 20 9 12c10 1 16 9 15 20zM24 26c10-2 15-9 15-18-9 0-15 7-15 18z" /></svg>}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                {line ? <Link href={`/products/${line.slug}`} className="font-serif text-lg leading-tight transition-colors hover:text-moss sm:text-xl">{line.name}</Link> : <p className="font-serif text-lg sm:text-xl">Product no longer available</p>}
                {line?.available && <p className="shrink-0 font-medium tabular-nums">{inr(line.price * quantity)}</p>}
              </div>
              {line && <p className="mt-1 text-xs text-ink/70">{[line.variant, line.size, inr(line.price)].filter(Boolean).join(" · ")}</p>}
              {!line?.available && <p className="mt-1 text-xs text-red-700">Unavailable. Please remove it to continue.</p>}
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                {line?.available && (
                  <div className="flex items-center border border-line bg-white text-sm">
                    <button className="inline-flex size-10 items-center justify-center transition-colors hover:text-moss" aria-label={`Decrease ${line.name}`} onClick={() => setQty(variantId, quantity - 1)}>−</button>
                    <span className="w-7 text-center tabular-nums">{quantity}</span>
                    <button className="inline-flex size-10 items-center justify-center transition-colors hover:text-moss disabled:opacity-30" aria-label={`Increase ${line.name}`} disabled={quantity >= 20} onClick={() => setQty(variantId, quantity + 1)}>+</button>
                  </div>
                )}
                <button className="inline-flex min-h-10 items-center text-xs uppercase tracking-[0.14em] text-ink/70 underline-offset-4 transition-colors hover:text-red-800 hover:underline" onClick={() => setQty(variantId, 0)}>Remove</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <aside className="h-fit border border-line bg-sand p-5 sm:p-7 lg:sticky lg:top-24">
        <h2 className="mb-4 text-2xl">Order summary</h2>
        <Totals subtotal={subtotal} delivery={deliveryFor(data, subtotal)} />
        {blocked ? <p className="mt-5 text-sm text-red-700">Remove unavailable items to check out.</p> : <Link href="/checkout" className="btn mt-5 w-full">Proceed to checkout</Link>}
        <Link href="/shop" className="mt-2 flex min-h-10 items-center justify-center text-xs uppercase tracking-[0.14em] underline-offset-4 hover:underline">Continue shopping</Link>
      </aside>
    </div>
  );
}
