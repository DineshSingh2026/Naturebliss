import type { Metadata } from "next";
import Catalogue from "@/components/Catalogue";
import { getCategories, getProducts } from "@/lib/api";

export const metadata: Metadata = {
  title: "Shop all products",
  description: "Browse Naturebliss hair care, skin care, body care and herbal soaps.",
  alternates: { canonical: "/shop" },
};

export default async function Shop({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [{ q }, products, categories] = await Promise.all([searchParams, getProducts(), getCategories()]);
  const query = typeof q === "string" ? q.slice(0, 80) : "";
  return (
    <>
      <header className="wrap py-8"><p className="eyebrow">The collection</p><h1 className="mt-2 text-4xl sm:text-5xl">Everyday rituals, from nature</h1></header>
      <Catalogue key={query} products={products} categories={categories} query={query} />
    </>
  );
}
