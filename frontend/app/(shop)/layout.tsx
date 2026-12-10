import { CartProvider } from "@/components/cart";
import Footer from "@/components/Footer";
import Tracker from "@/components/Tracker";
import Header from "@/components/Header";
import RevealObserver from "@/components/Reveal";
import WhatsAppButton from "@/components/WhatsAppButton";
import { getCategories, getSettings } from "@/lib/api";
import { SITE, waLink } from "@/lib/site";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  const links = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop All" },
    ...categories.map((c) => ({ href: `/categories/${c.slug}`, label: c.name })),
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
  ];
  return (
    // display: contents keeps the page layout identical; .shop scopes storefront-only styles (see globals.css).
    <div className="shop contents">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60] focus:bg-forest focus:p-3 focus:text-ivory">Skip to content</a>
      <CartProvider>
        <Tracker />
        <Header announcement={settings.announcement} links={links} />
        <main id="main">
          {settings.promoText && <p className="border-b border-line bg-mist px-4 py-2.5 text-center text-sm tracking-wide text-forest">{settings.promoText}</p>}
          {children}
        </main>
        <Footer categories={categories} settings={settings} />
      </CartProvider>
      <WhatsAppButton href={waLink(SITE.whatsapp, "Hello Naturebliss!")} />
      <RevealObserver />
    </div>
  );
}
