"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./cart";
import Logo from "./Logo";

export default function Header({ announcement, links }: { announcement: string; links: { href: string; label: string }[] }) {
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [q, setQ] = useState("");
  const { count, added } = useCart();
  const path = usePathname();
  const router = useRouter();
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => { setMenu(false); setSearch(false); }, [path]);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // Drawer: lock page scroll, close on Escape, return focus to the menu button.
  useEffect(() => {
    if (!menu) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", key);
    const btn = menuButton.current;
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", key); btn?.focus({ preventScroll: true }); };
  }, [menu]);

  const active = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
  const icon = "relative inline-flex size-11 items-center justify-center text-ink transition-colors duration-300 hover:text-moss";
  return (
    <>
      {announcement && <p className="bg-forest px-4 py-2 text-center text-[0.62rem] uppercase leading-relaxed tracking-[0.2em] text-ivory sm:text-[0.65rem]">{announcement}</p>}
      <header className={`sticky top-0 z-40 border-b bg-ivory/90 backdrop-blur-md transition-[box-shadow,border-color] duration-500 ${scrolled ? "border-line/70 shadow-[0_10px_30px_-22px_rgb(31_58_45/0.5)]" : "border-line"}`}>
        <div className={`wrap flex items-center gap-1 transition-[padding] duration-500 sm:gap-3 ${scrolled ? "py-1.5" : "py-2.5"}`}>
          <button ref={menuButton} type="button" className={`${icon} -ml-2.5 xl:hidden`} onClick={() => setMenu(true)} aria-expanded={menu} aria-controls="mobile-menu" aria-label="Open menu">
            <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M2 6h18M2 11h18M2 16h12" /></svg>
          </button>
          <Link href="/" aria-label="Naturebliss home" className="flex min-h-11 min-w-0 shrink items-center"><Logo /></Link>
          <nav aria-label="Main" className="mx-auto hidden gap-6 text-[0.7rem] uppercase tracking-[0.16em] xl:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}
                className={`link-line whitespace-nowrap py-2 transition-colors hover:text-moss ${active(l.href) ? "text-forest" : ""}`}>{l.label}</Link>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center xl:ml-0">
            <button type="button" className={icon} onClick={() => setSearch(!search)} aria-expanded={search} aria-controls="site-search" aria-label={search ? "Close search" : "Search"}>
              {search
                ? <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M4 4l12 12M16 4L4 16" /></svg>
                : <svg width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><circle cx="9" cy="9" r="6.5" /><path d="M14 14l5 5" /></svg>}
            </button>
            <Link href="/cart" className={`${icon} -mr-2.5`} aria-label={`Shopping cart, ${count} items`}>
              <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M4 7h14l-1 13H5zM8 9V5a3 3 0 016 0v4" /></svg>
              {count > 0 && <span key={added} className={`absolute right-1 top-1 flex size-4.5 items-center justify-center rounded-full bg-gold text-[0.6rem] font-semibold text-ink ${added ? "animate-bump" : ""}`}>{count}</span>}
            </Link>
          </div>
        </div>
        {search && (
          <form id="site-search" role="search" className="animate-drop wrap flex gap-2 pb-3" onSubmit={(e) => { e.preventDefault(); router.push(`/shop?q=${encodeURIComponent(q)}`); setSearch(false); }}>
            <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for oil, soap, serum…" aria-label="Search products" className="field min-w-0" />
            <button className="btn shrink-0 !px-5">Search</button>
          </form>
        )}
      </header>

      {menu && (
        <div className="fixed inset-0 z-50 xl:hidden" id="mobile-menu">
          <div className="animate-fade absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={() => setMenu(false)} aria-hidden />
          <nav aria-label="Mobile" className="animate-slide-left absolute inset-y-0 left-0 flex w-[min(22rem,86vw)] flex-col bg-ivory shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <Logo />
              <button type="button" autoFocus onClick={() => setMenu(false)} aria-label="Close menu" className={`${icon} -mr-2.5`}>
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M4 4l12 12M16 4L4 16" /></svg>
              </button>
            </div>
            <ul className="flex-1 overflow-y-auto overscroll-contain px-5 py-3">
              {links.map((l, i) => (
                <li key={l.href} className="hero-in"><Link href={l.href} onClick={() => setMenu(false)} aria-current={active(l.href) ? "page" : undefined} style={{ "--i": i * 0.5 } as React.CSSProperties}
                  className={`flex items-center justify-between border-b border-line py-4 font-serif text-xl transition-colors hover:text-moss ${active(l.href) ? "text-moss" : ""}`}>
                  {l.label}<span aria-hidden className="text-sm text-gold">→</span>
                </Link></li>
              ))}
            </ul>
            <p className="border-t border-line px-5 py-4 text-xs leading-relaxed text-ink/70">Herbal beauty, handmade in Hyderabad. Delivering across India.</p>
          </nav>
        </div>
      )}
    </>
  );
}
