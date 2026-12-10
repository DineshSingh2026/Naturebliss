import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/ProductCard";
import ProductDetail from "@/components/ProductDetail";
import Reviews from "@/components/Reviews";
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
      <nav aria-label="Breadcrumb" className="wrap pt-2 text-xs text-ink/70">
        <ol className="flex flex-wrap items-center gap-x-1.5">
          <li><Link href="/" className="inline-flex min-h-10 items-center hover:text-forest">Home</Link></li>
          <li aria-hidden>/</li>
          <li><Link href={`/categories/${p.category.slug}`} className="inline-flex min-h-10 items-center hover:text-forest">{p.category.name}</Link></li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="min-w-0 max-w-full truncate text-ink/90">{p.name}</li>
        </ol>
      </nav>
      <ProductDetail key={p.id} p={p} whatsapp={SITE.whatsapp} />
      <Reviews key={p.slug} slug={p.slug} />
      {related.length > 0 && (
        <section className="wrap pb-20 pt-6 lg:pt-10">
          <div data-reveal className="mb-8"><p className="eyebrow flex items-center gap-3"><span className="h-px w-6 bg-gold" aria-hidden />From {p.category.name}</p><h2 className="mt-3 text-3xl sm:text-4xl">You may also like</h2></div>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
