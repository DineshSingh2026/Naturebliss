"use client";
import { track } from "@/lib/track";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Item = { variantId: string; quantity: number };
type Cart = {
  items: Item[]; ready: boolean; count: number; added: number;
  add: (variantId: string, quantity?: number) => void;
  setQty: (variantId: string, quantity: number) => void;
  clear: () => void;
};

const Ctx = createContext<Cart | null>(null);
const KEY = "naturebliss-cart";

function read(): Item[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((i) => typeof i?.variantId === "string" && i.quantity > 0) : [];
  } catch { return []; }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const [ready, setReady] = useState(false);
  // Increments on every add-to-cart: drives the header badge bump and the confirmation toast.
  const [added, setAdded] = useState(0);

  useEffect(() => {
    setItems(read());
    setReady(true);
    const sync = (e: StorageEvent) => { if (e.key === KEY) setItems(read()); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const update = useCallback((fn: (i: Item[]) => Item[]) => {
    const next = fn(read());
    localStorage.setItem(KEY, JSON.stringify(next));
    setItems(next);
  }, []);

  const value = useMemo<Cart>(() => ({
    items, ready, added,
    count: items.reduce((s, i) => s + i.quantity, 0),
    add: (variantId, quantity = 1) => { setAdded((n) => n + 1); update((list) => list.some((i) => i.variantId === variantId)
      ? list.map((i) => i.variantId === variantId ? { ...i, quantity: Math.min(20, i.quantity + quantity) } : i)
      : [...list, { variantId, quantity: Math.min(20, quantity) }]); },
    setQty: (variantId, quantity) => update((list) => quantity < 1
      ? list.filter((i) => i.variantId !== variantId)
      : list.map((i) => i.variantId === variantId ? { ...i, quantity: Math.min(20, quantity) } : i)),
    clear: () => update(() => []),
  }), [items, ready, added, update]);

  return <Ctx.Provider value={value}>{children}<AddedToast added={added} /></Ctx.Provider>;
}

function AddedToast({ added }: { added: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!added) return;
    setShown(added);
    const t = setTimeout(() => setShown(0), 3200);
    return () => clearTimeout(t);
  }, [added]);
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-3 right-[4.5rem] z-40 min-[400px]:left-4 min-[400px]:right-20 sm:bottom-6 sm:left-auto sm:right-24 sm:w-80">
      {shown > 0 && (
        <div key={shown} className="animate-toast pointer-events-auto flex items-center gap-2 border border-line bg-ivory/95 py-2 pl-3 pr-1 min-[400px]:gap-3 min-[400px]:pl-4 text-sm shadow-[0_18px_40px_-20px_rgb(31_58_45/0.45)] backdrop-blur">
          <span className="hidden size-6 shrink-0 items-center justify-center rounded-full bg-forest text-ivory min-[360px]:flex">
            <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M3 8.5l3 3 7-7" /></svg>
          </span>
          <span className="min-w-0 flex-1 whitespace-nowrap">Added to cart</span>
          <Link href="/cart" className="inline-flex min-h-10 shrink-0 items-center whitespace-nowrap px-2 text-xs uppercase tracking-[0.14em] text-forest underline-offset-4 hover:underline">View cart</Link>
        </div>
      )}
    </div>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("CartProvider missing");
  return c;
}

export function AddToCart({ variantId, quantity = 1, available, className = "btn" }:
  { variantId: string; quantity?: number; available: boolean; className?: string }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1400);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <button type="button" className={className} disabled={!available} onClick={() => { add(variantId, quantity); track("cart", variantId); setDone(true); }}>
      <span aria-live="polite" className="inline-flex items-center gap-2">
        {done && available && <svg viewBox="0 0 16 16" className="animate-fade size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M3 8.5l3 3 7-7" /></svg>}
        {!available ? "Out of stock" : done ? "Added" : "Add to cart"}
      </span>
    </button>
  );
}
