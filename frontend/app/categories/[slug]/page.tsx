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
      <header className="wrap py-8"><p className="eyebrow">Category</p><h1 className="mt-2 text-4xl sm:text-5xl">{category.name}</h1><p className="mt-2 text-ink/70">{category.description}</p></header>
      <Catalogue key={category.slug} products={products} categories={categories} active={category.slug} />
    </>
  );
}
