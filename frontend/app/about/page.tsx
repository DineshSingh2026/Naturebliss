import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "About us", description: "Naturebliss is a herbal-inspired beauty and personal-care brand from Hyderabad.", alternates: { canonical: "/about" } };

export default function About() {
  return (
    <div className="wrap py-12">
      <p className="eyebrow">About us</p>
      <h1 className="mt-2 max-w-2xl text-4xl sm:text-5xl">Beauty rituals, <em className="text-moss">inspired by nature</em></h1>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-2">
        <div className="space-y-4 leading-relaxed text-ink/80">
          <p>Naturebliss is a beauty and personal-care brand based in Hussainialam, Hyderabad, Telangana.</p>
          <p>Our range includes handmade soaps, hair oils and serums, shampoo and conditioner, face and body washes, body butter, under-eye care and herbal hair colour.</p>
          <p>We deliver across India in secure packaging. If you want to know what is in a product before you order, just ask us.</p>
          <Link href="/shop" className="btn mt-3">Explore collection</Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[["story", "Handmade soaps in a basket"], ["soaps-batch", "A fresh batch of soaps"], ["bottles-batch", "Bottles prepared for an order"], ["packaging", "Parcels packed for delivery"]].map(([f, alt]) => (
            <div key={f} className="relative aspect-square"><Image src={`/images/brand/${f}.webp`} alt={alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" /></div>
          ))}
        </div>
      </div>
    </div>
  );
}
