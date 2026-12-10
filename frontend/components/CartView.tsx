"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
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
    <div className="py-20 text-center">
      <p className="font-serif text-3xl">Your cart is empty</p>
      <p className="mt-2 text-sm text-ink/70">Discover our hair, skin and body care.</p>
      <Link href="/shop" className="btn mt-6">Explore collection</Link>
    </div>
  );
}

export function Totals({ subtotal, delivery }: { subtotal: number; delivery: number | null }) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>
      <div className="flex justify-between"><dt>Delivery</dt><dd>{delivery === null ? "To be confirmed" : inr(delivery)}</dd></div>
      <div className="flex justify-between border-t border-line pt-3 text-base font-medium"><dt>Grand total</dt><dd>{delivery === null ? "To be confirmed" : inr(subtotal + delivery)}</dd></div>
    </dl>
  );
}

export default function CartView() {
  const { rows, loading, error, blocked, subtotal, data, setQty, refresh } = useLiveCart();
  if (loading) return <p className="py-20 text-center text-sm" role="status">Loading your cart…</p>;
  if (!rows.length) return <EmptyCart />;
  if (error) return <div className="py-20 text-center" role="alert"><p>We couldn’t load your cart.</p><button className="btn mt-4" onClick={refresh}>Try again</button></div>;

  return (
    <div className="grid gap-10 lg:grid-cols-[1.7fr_1fr]">
      <ul className="border-t border-line">
        {rows.map(({ variantId, quantity, line }) => (
          <li key={variantId} className="flex gap-4 border-b border-line py-4">
            <div className="relative size-24 shrink-0 overflow-hidden bg-mist">
              {line?.image ? <ProductImage src={line.image} name={line.name} sizes="96px" /> : null}
            </div>
            <div className="min-w-0 flex-1">
              {line ? <Link href={`/products/${line.slug}`} className="font-serif text-xl leading-tight">{line.name}</Link> : <p className="font-serif text-xl">Product no longer available</p>}
              {line && <p className="text-xs text-ink/70">{[line.variant, line.size, inr(line.price)].filter(Boolean).join(" · ")}</p>}
              {!line?.available && <p className="mt-1 text-xs text-red-700">Unavailable. Please remove it to continue.</p>}
              <div className="mt-3 flex items-center gap-4">
                {line?.available && (
                  <div className="flex items-center border border-line bg-white text-sm">
                    <button className="px-3 py-1.5" aria-label={`Decrease ${line.name}`} onClick={() => setQty(variantId, quantity - 1)}>−</button>
                    <span className="w-7 text-center">{quantity}</span>
                    <button className="px-3 py-1.5" aria-label={`Increase ${line.name}`} onClick={() => setQty(variantId, quantity + 1)}>+</button>
                  </div>
                )}
                <button className="text-xs underline underline-offset-4" onClick={() => setQty(variantId, 0)}>Remove</button>
              </div>
            </div>
            {line?.available && <p className="font-medium">{inr(line.price * quantity)}</p>}
          </li>
        ))}
      </ul>
      <aside className="h-fit bg-sand p-6 lg:sticky lg:top-28">
        <h2 className="mb-4 text-2xl">Order summary</h2>
        <Totals subtotal={subtotal} delivery={data?.deliveryCharge ?? null} />
        {blocked ? <p className="mt-5 text-sm text-red-700">Remove unavailable items to check out.</p> : <Link href="/checkout" className="btn mt-5 w-full">Proceed to checkout</Link>}
        <Link href="/shop" className="mt-3 block text-center text-xs underline underline-offset-4">Continue shopping</Link>
      </aside>
    </div>
  );
}
