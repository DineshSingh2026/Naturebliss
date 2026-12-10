"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Item = { variantId: string; quantity: number };
type Cart = {
  items: Item[]; ready: boolean; count: number;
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
    items, ready,
    count: items.reduce((s, i) => s + i.quantity, 0),
    add: (variantId, quantity = 1) => update((list) => list.some((i) => i.variantId === variantId)
      ? list.map((i) => i.variantId === variantId ? { ...i, quantity: Math.min(20, i.quantity + quantity) } : i)
      : [...list, { variantId, quantity: Math.min(20, quantity) }]),
    setQty: (variantId, quantity) => update((list) => quantity < 1
      ? list.filter((i) => i.variantId !== variantId)
      : list.map((i) => i.variantId === variantId ? { ...i, quantity: Math.min(20, quantity) } : i)),
    clear: () => update(() => []),
  }), [items, ready, update]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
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
    <button type="button" className={className} disabled={!available} onClick={() => { add(variantId, quantity); setDone(true); }}>
      <span aria-live="polite">{!available ? "Out of stock" : done ? "Added ✓" : "Add to cart"}</span>
    </button>
  );
}
