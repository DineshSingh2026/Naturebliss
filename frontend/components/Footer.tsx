import Link from "next/link";
import { POLICIES } from "@/lib/content";
import { SITE, waLink } from "@/lib/site";
import type { Category, Settings } from "@/lib/types";

export default function Footer({ categories, settings }: { categories: Category[]; settings: Settings }) {
  const col = "space-y-0.5 text-sm text-ivory/75 sm:space-y-1";
  const head = "mb-3 text-[0.68rem] uppercase tracking-[0.24em] text-gold";
  // Links get a comfortable tap height on phones without looking spaced out on desktop.
  const a = "inline-flex min-h-10 items-center transition-colors duration-300 hover:text-ivory sm:min-h-8";
  return (
    <footer className="bg-forest text-ivory">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 py-14 sm:py-16 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.3fr] lg:gap-10 lg:py-20">
        <div className="col-span-2 lg:col-span-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo/badge.webp" alt="Naturebliss – herbal hair and skin care" width={176} height={176} loading="lazy" className="size-40 sm:size-44" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-ivory/75">Herbal-inspired beauty and personal care, made in Hyderabad and delivered across India.</p>
        </div>
        <nav aria-label="Quick links"><p className={head}>Explore</p><ul className={col}>
          {[["/", "Home"], ["/shop", "Shop all"], ["/about", "About us"], ["/contact", "Contact"], ["/cart", "Cart"]].map(([h, l]) => <li key={h}><Link href={h} className={a}>{l}</Link></li>)}
        </ul></nav>
        <nav aria-label="Categories"><p className={head}>Categories</p><ul className={col}>
          {categories.map((c) => <li key={c.slug}><Link href={`/categories/${c.slug}`} className={a}>{c.name}</Link></li>)}
        </ul></nav>
        <nav aria-label="Policies"><p className={head}>Policies</p><ul className={col}>
          {Object.entries(POLICIES).map(([slug, p]) => <li key={slug}><Link href={`/policies/${slug}`} className={a}>{p.title}</Link></li>)}
        </ul></nav>
        <div className="col-span-2 sm:col-span-1"><p className={head}>Contact</p><ul className={`${col} break-words`}>
          <li><a href={waLink(SITE.whatsapp, "Hello Naturebliss!")} target="_blank" rel="noopener noreferrer" className={a}>WhatsApp +{SITE.whatsapp.slice(0, 2)} {SITE.whatsapp.slice(2)}</a></li>
          <li><a href={`mailto:${settings.email}`} className={a}>{settings.email}</a></li>
          <li><a href={settings.instagram} target="_blank" rel="noopener noreferrer" className={a}>Instagram @the_nature.bliss</a></li>
          <li className="py-2.5 sm:py-1.5">{settings.location}</li>
        </ul></div>
      </div>
      <div className="border-t border-ivory/15"><p className="mx-auto max-w-[80rem] py-5 pl-4 pr-20 text-xs tracking-wide text-ivory/60 sm:px-5 sm:text-center">© {new Date().getFullYear()} Naturebliss · Herbal beauty from Hyderabad</p></div>
    </footer>
  );
}
