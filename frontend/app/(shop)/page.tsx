import Image from "next/image";
import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import { ProductGrid } from "@/components/ProductCard";
import { getCategories, getProducts, getSettings } from "@/lib/api";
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
    <div data-reveal className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
      <div className="min-w-0">
        <p className="eyebrow flex items-center gap-3"><span className="h-px w-6 bg-gold" aria-hidden />{eyebrow}</p>
        <h2 className="mt-3 text-[1.9rem] uppercase leading-[1.05] tracking-[0.02em] sm:text-4xl lg:text-[2.6rem]">{title}</h2>
      </div>
      {href && <Link href={href} className="group inline-flex min-h-10 shrink-0 items-center gap-2 text-xs uppercase tracking-[0.18em] text-forest">
        <span className="link-line">View all</span><span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
      </Link>}
    </div>
  );
}

export default async function Home() {
  const [products, categories, s] = await Promise.all([getProducts(), getCategories(), getSettings()]);
  const words = s.heroHeading.split(" ");
  const last = words.pop();
  const featured = products.filter((p) => p.featured).slice(0, 8);
  const favourites = products.filter((p) => p.favourite).slice(0, 4);

  return (
    <>
      <section className="grid overflow-hidden bg-sand lg:min-h-[min(44rem,calc(100svh-7rem))] lg:grid-cols-[1fr_1.15fr]">
        <div className="order-2 flex items-center px-5 py-12 sm:px-10 sm:py-16 lg:order-1 lg:py-20 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <div className="hero-in max-w-lg">
            <p className="eyebrow" style={{ "--i": 0 } as React.CSSProperties}>Naturebliss · Herbal beauty</p>
            <h1 className="mt-5 text-[2.6rem] uppercase leading-[1.02] min-[400px]:text-5xl sm:text-6xl xl:text-7xl" style={{ "--i": 1 } as React.CSSProperties}>{words.join(" ")} <em className="text-moss">{last}</em></h1>
            <span className="my-6 block sm:my-7" style={{ "--i": 2 } as React.CSSProperties}><span className="hero-rule block h-px w-16 bg-gold" /></span>
            <p className="max-w-md leading-relaxed text-ink/80 sm:text-lg" style={{ "--i": 2 } as React.CSSProperties}>{s.heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3" style={{ "--i": 3 } as React.CSSProperties}>
              <Link href="/shop" className="btn">Explore collection</Link>
              <Link href="/about" className="btn btn-outline">Our story</Link>
            </div>
          </div>
        </div>
        <div className="relative order-1 min-h-[19rem] overflow-hidden min-[400px]:min-h-80 sm:min-h-[28rem] lg:order-2">
          <Image src={s.heroImage} alt="Naturebliss handmade soaps and bottles arranged in a woven basket" fill priority sizes="(min-width:1024px) 55vw, 100vw" className="hero-img object-cover" />
          <div className="absolute inset-y-0 left-0 hidden w-40 bg-gradient-to-r from-sand to-transparent lg:block" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-sand/70 to-transparent lg:hidden" />
        </div>
      </section>

      <section aria-label="Why Naturebliss" className="border-b border-line">
        <h2 className="sr-only">Why Naturebliss?</h2>
        <ul className="wrap grid grid-cols-2 gap-y-9 py-11 sm:py-14 lg:grid-cols-4 lg:divide-x lg:divide-line">
          {WHY.map(([title, text, d], i) => (
            <li key={title} data-reveal style={{ "--d": `${i * 90}ms` } as React.CSSProperties} className="group px-2 text-center sm:px-4">
              <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-line bg-ivory transition-colors duration-500 group-hover:border-gold">
                <svg viewBox="0 0 24 24" className="size-7 text-forest" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden><path d={d} /></svg>
              </span>
              <h3 className="mt-4 text-lg sm:text-xl">{title}</h3>
              <p className="mx-auto mt-1 max-w-52 text-xs leading-relaxed text-ink/70">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap py-16 sm:py-20 lg:py-24">
        <Heading eyebrow="Find your ritual" title="Shop by category" />
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {categories.map((c, i) => (
            <Link key={c.slug} href={`/categories/${c.slug}`} data-reveal style={{ "--d": `${i * 90}ms` } as React.CSSProperties} className="group relative aspect-[3/4] overflow-hidden bg-forest">
              {c.imageUrl && <Image src={c.imageUrl} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-out-quint)] group-hover:scale-[1.06]" />}
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent transition-opacity duration-500 group-hover:opacity-90" />
              <span className="absolute inset-2 border border-ivory/0 transition-colors duration-500 group-hover:border-ivory/40 sm:inset-3" aria-hidden />
              <span className="absolute inset-x-0 bottom-0 p-4 text-ivory sm:p-6">
                <span className="block font-serif text-xl leading-tight sm:text-3xl">{c.name}</span>
                <span className="eyebrow mt-1.5 inline-flex items-center gap-2 !text-[0.6rem] !text-gold sm:!text-[0.7rem]">Shop now <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span></span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="wrap pb-16 sm:pb-20 lg:pb-24">
          <Heading eyebrow="Selected for you" title="Featured products" href="/shop" />
          <ProductGrid products={featured} />
        </section>
      )}

      <section className="grid bg-mist lg:grid-cols-2">
        <div className="relative min-h-80 overflow-hidden sm:min-h-[26rem] lg:min-h-[36rem]">
          <Image src="/images/brand/story.webp" alt="Handmade Naturebliss soaps arranged for an order" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex items-center px-5 py-14 sm:px-12 lg:px-16 lg:py-20">
          <div data-reveal className="max-w-md">
            <p className="eyebrow flex items-center gap-3"><span className="h-px w-6 bg-gold" aria-hidden />Our story</p>
            <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">Made by hand, <em className="text-moss">packed with care</em></h2>
            <p className="mt-6 leading-relaxed text-ink/80">{s.brandIntro}</p>
            <Link href="/about" className="btn btn-outline mt-7">About us</Link>
          </div>
        </div>
      </section>

      {favourites.length > 0 && (
        <section className="wrap py-16 sm:py-20 lg:py-24">
          <Heading eyebrow="Loved in our messages" title="Customer favourites" href="/shop" />
          <ProductGrid products={favourites} />
        </section>
      )}

      <section className="bg-sand py-16 sm:py-20 lg:py-24">
        <div className="wrap">
          <Heading eyebrow="From WhatsApp" title="What customers say" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <figure key={t.text} data-reveal style={{ "--d": `${(i % 3) * 90}ms` } as React.CSSProperties}
                className="flex flex-col border border-line bg-ivory p-6 transition-[border-color,box-shadow] duration-500 hover:border-gold/60 hover:shadow-[0_20px_40px_-30px_rgb(31_58_45/0.4)] sm:p-7">
                <span aria-hidden className="font-serif text-5xl leading-none text-gold/70">“</span>
                <blockquote className="-mt-3 font-serif text-xl leading-snug">{t.text}</blockquote>
                <figcaption className="eyebrow mt-auto pt-5">{t.about}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-xs text-ink/70">Genuine customer messages shared with us. Individual experiences vary.</p>
        </div>
      </section>

      <section className="py-16 sm:py-20 lg:py-24">
        <div className="wrap"><Heading eyebrow="Behind the scenes" title="From our workspace" /></div>
        {/* Swipeable row on phones, three columns from tablet up. */}
        <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-[max(1rem,calc((100vw-80rem)/2+1rem))] pb-2 [scrollbar-width:none] sm:mx-auto sm:grid sm:max-w-[80rem] sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-5 lg:px-8 [&::-webkit-scrollbar]:hidden">
          {[["conditioner", "Fresh hibiscus and flaxseed conditioner"], ["serum", "A batch of hair growth serum"], ["ready-to-ship", "An order packed and ready"]].map(([v, label], i) => (
            <figure key={v} data-reveal style={{ "--d": `${i * 90}ms` } as React.CSSProperties} className="w-[68%] shrink-0 snap-center sm:w-auto">
              <video src={`/videos/${v}.mp4`} poster={`/videos/${v}.webp`} aria-label={label} controls muted loop playsInline preload="none" className="aspect-[9/16] w-full bg-ink object-cover" />
              <figcaption className="mt-2.5 text-xs text-ink/70">{label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="wrap pb-16 sm:pb-20 lg:pb-24">
        <Heading eyebrow="@the_nature.bliss" title="On Instagram" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {["brand/soaps-batch", "brand/bottles-batch", "brand/soap-assortment", "brand/packaging"].map((f, i) => (
            <a key={f} href={s.instagram} target="_blank" rel="noopener noreferrer" aria-label="See Naturebliss on Instagram" data-reveal style={{ "--d": `${i * 80}ms` } as React.CSSProperties} className="group relative aspect-square overflow-hidden bg-mist">
              <Image src={`/images/${f}.webp`} alt="" fill sizes="(min-width:640px) 25vw, 50vw" className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-quint)] group-hover:scale-[1.06]" />
              <span className="absolute inset-0 flex items-center justify-center bg-forest/0 text-ivory opacity-0 transition duration-500 group-hover:bg-forest/35 group-hover:opacity-100" aria-hidden>
                <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" /></svg>
              </span>
            </a>
          ))}
        </div>
        <div className="mt-8 text-center"><a href={s.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-outline">Follow on Instagram</a></div>
      </section>

      <section className="border-t border-line bg-mist px-4 py-16 text-center sm:py-20 lg:py-24">
        <div data-reveal>
          <p className="eyebrow">Questions?</p>
          <h2 className="mt-3 text-4xl sm:text-5xl">Talk to us</h2>
          <p className="mx-auto mb-8 mt-3 max-w-md text-sm leading-relaxed text-ink/70">Ask about a product, bulk order or gifting. Your message opens in WhatsApp.</p>
        </div>
        <EnquiryForm whatsapp={SITE.whatsapp} />
      </section>
    </>
  );
}
