import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/ProductCard";
import ProductDetail from "@/components/ProductDetail";
import { getProduct, getProducts } from "@/lib/api";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return {
    title: p.name, description: p.description, alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description: p.description, images: p.images.map((i) => i.url) },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const related = (await getProducts()).filter((x) => x.category.slug === p.category.slug && x.id !== p.id).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product",
    name: p.name, description: p.description, category: p.category.name,
    brand: { "@type": "Brand", name: SITE.name },
    ...(p.images.length && { image: p.images.map((i) => SITE.url + i.url) }),
    offers: p.variants.map((v) => ({
      "@type": "Offer", price: v.price, priceCurrency: "INR", url: `${SITE.url}/products/${p.slug}`,
      availability: `https://schema.org/${v.available ? "InStock" : "OutOfStock"}`,
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="wrap pt-4 text-xs text-ink/70">
        <Link href="/">Home</Link> / <Link href={`/categories/${p.category.slug}`}>{p.category.name}</Link> / <span aria-current="page">{p.name}</span>
      </nav>
      <ProductDetail key={p.id} p={p} whatsapp={SITE.whatsapp} />
      {related.length > 0 && <section className="wrap pb-20"><h2 className="mb-6 text-3xl">You may also like</h2><ProductGrid products={related} /></section>}
    </>
  );
}
