"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./cart";
import Logo from "./Logo";

export default function Header({ announcement, links }: { announcement: string; links: { href: string; label: string }[] }) {
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const { count } = useCart();
  const path = usePathname();
  const router = useRouter();
  useEffect(() => { setMenu(false); setSearch(false); }, [path]);

  const icon = "p-2 hover:text-moss";
  return (
    <>
      {announcement && <p className="bg-forest px-4 py-2 text-center text-[0.65rem] uppercase tracking-[0.2em] text-ivory">{announcement}</p>}
      <header className="sticky top-0 z-40 border-b border-line bg-ivory/95 backdrop-blur">
        <div className="wrap flex items-center gap-3 py-3">
          <button type="button" className={`${icon} -ml-2 xl:hidden`} onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Menu">
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4"><path d={menu ? "M4 4l14 14M18 4L4 18" : "M2 6h18M2 11h18M2 16h18"} /></svg>
          </button>
          <Link href="/" aria-label="Naturebliss home"><Logo /></Link>
          <nav aria-label="Main" className="mx-auto hidden gap-5 text-[0.7rem] uppercase tracking-[0.14em] xl:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}
                className={`border-b py-1 whitespace-nowrap ${path === l.href ? "border-gold" : "border-transparent hover:border-gold"}`}>{l.label}</Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center xl:ml-0">
            <button type="button" className={icon} onClick={() => setSearch(!search)} aria-expanded={search} aria-label="Search">
              <svg width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.4"><circle cx="9" cy="9" r="6.5" /><path d="M14 14l5 5" /></svg>
            </button>
            <Link href="/cart" className={`${icon} relative`} aria-label={`Shopping cart, ${count} items`}>
              <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M4 7h14l-1 13H5zM8 9V5a3 3 0 016 0v4" /></svg>
              {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex size-4.5 items-center justify-center rounded-full bg-gold text-[0.6rem] font-semibold text-ink">{count}</span>}
            </Link>
          </div>
        </div>
        {search && (
          <form className="wrap flex gap-2 pb-3" onSubmit={(e) => { e.preventDefault(); router.push(`/shop?q=${encodeURIComponent(q)}`); setSearch(false); }}>
            <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for oil, soap, serum…" aria-label="Search products" className="field" />
            <button className="btn">Search</button>
          </form>
        )}
        {menu && (
          <nav aria-label="Mobile" className="max-h-[70vh] overflow-y-auto border-t border-line xl:hidden">
            {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setMenu(false)} className="wrap block border-b border-line py-3.5 text-sm">{l.label}</Link>)}
          </nav>
        )}
      </header>
    </>
  );
}
