"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { api } from "@/lib/admin";

const action = "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-sm border text-sm transition-colors";

function Icon({ d }: { d: string }) {
  return <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
}

export default function Nav({ email, role }: { email: string; role: string }) {
  const path = usePathname();
  const owner = role === "OWNER";
  const links = [
    ["/admin", "Dashboard"], ["/admin/orders", "Orders"], ["/admin/products", "Products"],
    ...(owner ? [["/admin/categories", "Categories"], ["/admin/content", "Website content"], ["/admin/coupons", "Coupons"], ["/admin/reviews", "Reviews"], ["/admin/analytics", "Analytics"]] : []),
    ["/admin/team", owner ? "Team & activity" : "My account"],
  ];
  return (
    <aside className="print:hidden bg-forest p-4 text-ivory lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-y-auto">
      <Link href="/admin" className="flex items-center gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo/mark.png" alt="" className="size-11 shrink-0" />
        <span className="min-w-0 leading-none">
          <span className="block font-serif text-lg uppercase tracking-[0.08em]">Naturebliss</span>
          <span className="mt-1 block text-[0.55rem] uppercase tracking-[0.34em] text-gold">Admin</span>
        </span>
      </Link>
      <nav aria-label="Admin" className="mt-4 grid grid-cols-2 gap-1 text-sm sm:grid-cols-3 lg:mt-8 lg:grid-cols-1">
        {links.map(([href, text]) => (
          <Link key={href} href={href} className={`px-3 py-2.5 ${(href === "/admin" ? path === href : path.startsWith(href)) ? "bg-ivory/15 text-gold" : "hover:bg-ivory/10"}`}>{text}</Link>
        ))}
      </nav>
      <div className="mt-4 border-t border-ivory/15 pt-4 lg:mt-auto">
        <div className="flex items-center gap-3">
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gold font-serif text-xl uppercase text-forest">{email.charAt(0)}</span>
          <span className="min-w-0">
            <span className="block text-sm font-medium">{owner ? "Owner" : "Staff"}</span>
            <span className="block truncate text-xs text-ivory/70" title={email}>{email}</span>
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-1">
          <a href="/" target="_blank" className={`${action} border-gold/60 text-gold hover:bg-gold hover:text-forest`}>
            <Icon d="M14 4h6v6M20 4l-9 9M19 14v5H5V5h5" />View website
          </a>
          <button type="button" className={`${action} border-ivory/30 hover:bg-ivory hover:text-forest`} onClick={() => api("/logout", "POST").finally(() => location.assign("/admin/login"))}>
            <Icon d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />Sign out
          </button>
        </div>
      </div>
    </aside>
  );
}
