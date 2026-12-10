import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Catalogue from "@/components/Catalogue";
import { getCategories, getProducts } from "@/lib/api";

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  const categories = await getCategories();
  return { categories, category: categories.find((c) => c.slug === slug) };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await find(params);
  return category ? { title: category.name, description: category.description ?? undefined, alternates: { canonical: `/categories/${category.slug}` } } : {};
}

export default async function CategoryPage({ params }: Props) {
  const { categories, category } = await find(params);
  if (!category) notFound();
  const products = (await getProducts()).filter((p) => p.category.slug === category.slug);
  return (
    <>
      <header className="hero-in wrap py-10 sm:py-14"><p className="eyebrow">Category</p><h1 className="mt-3 text-4xl leading-[1.05] sm:text-5xl lg:text-6xl" style={{ "--i": 1 } as React.CSSProperties}>{category.name}</h1>{category.description && <p className="mt-3 max-w-xl leading-relaxed text-ink/70" style={{ "--i": 2 } as React.CSSProperties}>{category.description}</p>}</header>
      <Catalogue key={category.slug} products={products} categories={categories} active={category.slug} />
    </>
  );
}
