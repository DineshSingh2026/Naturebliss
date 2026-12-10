import Link from "next/link";
import { POLICIES } from "@/lib/content";
import { SITE, waLink } from "@/lib/site";
import type { Category } from "@/lib/types";
import Logo from "./Logo";

export default function Footer({ categories }: { categories: Category[] }) {
  const col = "space-y-2.5 text-sm text-ivory/75";
  const head = "mb-4 text-[0.68rem] uppercase tracking-[0.24em] text-gold";
  return (
    <footer className="bg-forest text-ivory">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light />
          <p className="mt-4 text-sm leading-relaxed text-ivory/75">Herbal-inspired beauty and personal care, made in Hyderabad and delivered across India.</p>
        </div>
        <nav aria-label="Quick links"><p className={head}>Explore</p><ul className={col}>
          {[["/", "Home"], ["/shop", "Shop all"], ["/about", "About us"], ["/contact", "Contact"], ["/cart", "Cart"]].map(([h, l]) => <li key={h}><Link href={h} className="hover:text-ivory">{l}</Link></li>)}
        </ul></nav>
        <nav aria-label="Categories"><p className={head}>Categories</p><ul className={col}>
          {categories.map((c) => <li key={c.slug}><Link href={`/categories/${c.slug}`} className="hover:text-ivory">{c.name}</Link></li>)}
        </ul></nav>
        <nav aria-label="Policies"><p className={head}>Policies</p><ul className={col}>
          {Object.entries(POLICIES).map(([slug, p]) => <li key={slug}><Link href={`/policies/${slug}`} className="hover:text-ivory">{p.title}</Link></li>)}
        </ul></nav>
        <div><p className={head}>Contact</p><ul className={`${col} break-words`}>
          <li><a href={waLink(SITE.whatsapp, "Hello Naturebliss!")} target="_blank" rel="noopener noreferrer" className="hover:text-ivory">WhatsApp +{SITE.whatsapp.slice(0, 2)} {SITE.whatsapp.slice(2)}</a></li>
          <li><a href={`mailto:${SITE.email}`} className="hover:text-ivory">{SITE.email}</a></li>
          <li><a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-ivory">Instagram @the_nature.bliss</a></li>
          <li>{SITE.location}</li>
        </ul></div>
      </div>
      <p className="border-t border-ivory/15 py-5 text-center text-xs text-ivory/60">© {new Date().getFullYear()} Naturebliss</p>
    </footer>
  );
}
