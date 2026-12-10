import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/api";
import { POLICIES } from "@/lib/content";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return [
    "/", "/shop", "/about", "/contact",
    ...categories.map((c) => `/categories/${c.slug}`),
    ...products.map((p) => `/products/${p.slug}`),
    ...Object.keys(POLICIES).map((s) => `/policies/${s}`),
  ].map((path) => ({ url: SITE.url + path }));
}
