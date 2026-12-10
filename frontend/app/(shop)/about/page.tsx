import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "About us", description: "Naturebliss is a herbal-inspired beauty and personal-care brand from Hyderabad.", alternates: { canonical: "/about" } };

export default function About() {
  return (
    <div className="wrap py-12 sm:py-16 lg:py-20">
      <div className="hero-in">
        <p className="eyebrow">About us</p>
        <h1 className="mt-3 max-w-2xl text-4xl leading-[1.05] sm:text-5xl lg:text-6xl" style={{ "--i": 1 } as React.CSSProperties}>Beauty rituals, <em className="text-moss">inspired by nature</em></h1>
        <span className="mt-7 block" style={{ "--i": 2 } as React.CSSProperties}><span className="hero-rule block h-px w-16 bg-gold" /></span>
      </div>
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div data-reveal className="space-y-4 leading-relaxed text-ink/80 sm:text-lg">
          <p>Naturebliss is a beauty and personal-care brand based in Hyderabad, Telangana.</p>
          <p>Our range includes handmade soaps, hair oils and serums, shampoo and conditioner, face and body washes, body butter, under-eye care and herbal hair colour.</p>
          <p>We deliver across India in secure packaging. If you want to know what is in a product before you order, just ask us.</p>
          <Link href="/shop" className="btn mt-3">Explore collection</Link>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {[["story", "Handmade soaps arranged for an order"], ["soaps-batch", "A fresh batch of soaps"], ["bottles-batch", "Bottles prepared for an order"], ["packaging", "Parcels packed for delivery"]].map(([f, alt], i) => (
            <div key={f} data-reveal style={{ "--d": `${i * 90}ms` } as React.CSSProperties} className={`group relative aspect-square overflow-hidden bg-mist ${i % 2 ? "sm:translate-y-8" : ""}`}>
              <Image src={`/images/brand/${f}.webp`} alt={alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-quint)] group-hover:scale-[1.05]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
