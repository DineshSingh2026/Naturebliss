import Image from "next/image";
import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import { ProductGrid } from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/api";
import { TESTIMONIALS } from "@/lib/content";
import { SITE } from "@/lib/site";

const WHY = [
  ["Handmade", "Soaps and care essentials made by hand in Hyderabad.", "M12 21c-5-3-8-7-8-11V5l8-2 8 2v5c0 4-3 8-8 11z"],
  ["Herbal-inspired", "Formulations that draw on familiar herbs and botanicals.", "M12 21V8M12 15C6 14 4 9 4 5c5 0 9 4 8 10zM12 12c5-1 8-4 8-8-5 0-8 3-8 8z"],
  ["Secure packaging", "Orders are packed carefully for the journey.", "M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9"],
  ["All-India delivery", "Order from anywhere in India.", "M2 6h12v11H2zM14 10h5l3 4v3h-8M6 20a2 2 0 100-4 2 2 0 000 4zM17 20a2 2 0 100-4 2 2 0 000 4z"],
];

function Heading({ eyebrow, title, href }: { eyebrow: string; title: string; href?: string }) {
  return (
    <div className="mb-7 flex items-end justify-between gap-4">
      <div><p className="eyebrow">{eyebrow}</p><h2 className="mt-2 text-3xl uppercase sm:text-4xl">{title}</h2></div>
      {href && <Link href={href} className="shrink-0 text-sm underline underline-offset-4">View all</Link>}
    </div>
  );
}

export default async function Home() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const featured = products.filter((p) => p.featured).slice(0, 8);
  const favourites = products.filter((p) => p.favourite).slice(0, 4);

  return (
    <>
      <section className="grid bg-sand lg:min-h-[38rem] lg:grid-cols-[1fr_1.15fr]">
        <div className="order-2 flex items-center px-6 py-14 lg:order-1 lg:pl-[max(1.5rem,calc((100vw-80rem)/2+1.25rem))]">
          <div className="max-w-md">
            <p className="eyebrow">Naturebliss · Herbal beauty</p>
            <h1 className="mt-5 text-5xl uppercase leading-[1.02] sm:text-6xl">Discover the beauty of <em className="text-moss">nature</em></h1>
            <span className="my-6 block h-px w-14 bg-gold" />
            <p className="leading-relaxed text-ink/80">Thoughtfully crafted beauty and personal-care essentials for your everyday ritual.</p>
            <Link href="/shop" className="btn mt-8">Explore collection</Link>
          </div>
        </div>
        <div className="relative order-1 min-h-80 sm:min-h-[28rem] lg:order-2">
          <Image src="/images/brand/hero.webp" alt="Bottles of herbal hair care surrounded by rosemary, lavender and rose petals" fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
          <div className="absolute inset-y-0 left-0 hidden w-32 bg-gradient-to-r from-sand to-transparent lg:block" />
        </div>
      </section>

      <section aria-label="Why Naturebliss" className="border-b border-line">
        <h2 className="sr-only">Why Naturebliss?</h2>
        <ul className="wrap grid grid-cols-2 gap-y-8 py-10 lg:grid-cols-4 lg:divide-x lg:divide-line">
          {WHY.map(([title, text, d]) => (
            <li key={title} className="px-3 text-center">
              <svg viewBox="0 0 24 24" className="mx-auto size-8 text-forest" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden><path d={d} /></svg>
              <h3 className="mt-3 text-lg">{title}</h3>
              <p className="mx-auto mt-1 max-w-52 text-xs leading-relaxed text-ink/70">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap py-16">
        <Heading eyebrow="Find your ritual" title="Shop by category" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.slug} href={`/categories/${c.slug}`} className="group relative aspect-[3/4] overflow-hidden bg-forest">
              {c.imageUrl && <Image src={c.imageUrl} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-4 text-ivory">
                <span className="block font-serif text-2xl">{c.name}</span>
                <span className="eyebrow !text-gold">Shop now →</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="wrap pb-16">
          <Heading eyebrow="Selected for you" title="Featured products" href="/shop" />
          <ProductGrid products={featured} />
        </section>
      )}

      <section className="grid bg-mist lg:grid-cols-2">
        <div className="relative min-h-80 lg:min-h-[32rem]">
          <Image src="/images/brand/story.webp" alt="Handmade Naturebliss soaps in a woven basket" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex items-center px-6 py-14 sm:px-12">
          <div className="max-w-md">
            <p className="eyebrow">Our story</p>
            <h2 className="mt-3 text-4xl leading-tight">Made by hand, <em>packed with care</em></h2>
            <p className="mt-5 leading-relaxed text-ink/80">Naturebliss is a beauty and personal-care brand from Hussainialam, Hyderabad. We make herbal-inspired soaps, hair care, skin care and body care, and send them to customers across India.</p>
            <Link href="/about" className="btn btn-outline mt-7">About us</Link>
          </div>
        </div>
      </section>

      {favourites.length > 0 && (
        <section className="wrap py-16">
          <Heading eyebrow="Loved in our messages" title="Customer favourites" href="/shop" />
          <ProductGrid products={favourites} />
        </section>
      )}

      <section className="bg-sand py-16">
        <div className="wrap">
          <Heading eyebrow="From WhatsApp" title="What customers say" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.text} className="border border-line bg-ivory p-6">
                <blockquote className="font-serif text-xl leading-snug">“{t.text}”</blockquote>
                <figcaption className="eyebrow mt-4">{t.about}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-xs text-ink/70">Genuine customer messages shared with us. Individual experiences vary.</p>
        </div>
      </section>

      <section className="wrap py-16">
        <Heading eyebrow="Behind the scenes" title="From our workspace" />
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {[["conditioner", "Fresh hibiscus and flaxseed conditioner"], ["serum", "A batch of hair growth serum"], ["ready-to-ship", "An order packed and ready"]].map(([v, label]) => (
            <video key={v} src={`/videos/${v}.mp4`} poster={`/videos/${v}.webp`} aria-label={label} controls muted loop playsInline preload="none" className="aspect-[9/16] w-full bg-ink object-cover" />
          ))}
        </div>
      </section>

      <section className="wrap pb-16">
        <Heading eyebrow="@the_nature.bliss" title="On Instagram" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {["brand/soaps-batch", "brand/bottles-batch", "brand/soap-assortment", "brand/packaging"].map((f) => (
            <a key={f} href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="See Naturebliss on Instagram" className="group relative aspect-square overflow-hidden">
              <Image src={`/images/${f}.webp`} alt="" fill sizes="(min-width:640px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
            </a>
          ))}
        </div>
        <div className="mt-6 text-center"><a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-outline">Follow on Instagram</a></div>
      </section>

      <section className="border-t border-line bg-mist px-5 py-16 text-center">
        <p className="eyebrow">Questions?</p>
        <h2 className="mb-7 mt-2 text-4xl">Talk to us</h2>
        <EnquiryForm whatsapp={SITE.whatsapp} />
      </section>
    </>
  );
}
