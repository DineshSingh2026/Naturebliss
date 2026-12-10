import { cache } from "react";
import type { Category, OrderView, Product, Settings } from "./types";

// Server-side calls to the backend. Not cached, so catalogue edits appear immediately.
async function get<T>(path: string): Promise<T | null> {
  const res = await fetch(`${process.env.API_URL ?? "http://localhost:4000"}/api${path}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${path} failed (${res.status})`);
  return res.json() as Promise<T>;
}

export const getProducts = cache(async () => (await get<Product[]>("/products"))!);
export const getCategories = cache(async () => (await get<Category[]>("/categories"))!);
export const getSettings = cache(async () => (await get<Settings>("/settings"))!);
export const getProduct = cache((slug: string) => get<Product>(`/products/${encodeURIComponent(slug)}`));
export const getOrder = (n: string, key: string) =>
  get<OrderView>(`/orders/${encodeURIComponent(n)}?key=${encodeURIComponent(key)}`);
