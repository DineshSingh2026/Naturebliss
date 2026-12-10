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
      <header className="hero-in wrap py-10 sm:py-14"><p className="eyebrow">The collection</p><h1 className="mt-3 max-w-3xl text-4xl leading-[1.05] sm:text-5xl lg:text-6xl" style={{ "--i": 1 } as React.CSSProperties}>Everyday rituals, <em className="text-moss">from nature</em></h1></header>
      <Catalogue key={query} products={products} categories={categories} query={query} />
    </>
  );
}
