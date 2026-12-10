import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { CartProvider } from "@/components/cart";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { getCategories, getSettings } from "@/lib/api";
import { SITE, waLink } from "@/lib/site";
import "./globals.css";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--f-serif" });
const sans = Jost({ subsets: ["latin"], variable: "--f-sans" });

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Naturebliss | Herbal beauty & personal care", template: "%s | Naturebliss" },
  description: "Herbal-inspired soaps, hair care, skin care and body care from Hyderabad. Delivering across India.",
  openGraph: { siteName: "Naturebliss", type: "website", images: ["/images/brand/hero.webp"] },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  const links = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop All" },
    ...categories.map((c) => ({ href: `/categories/${c.slug}`, label: c.name })),
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
  ];
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-forest focus:p-3 focus:text-ivory">Skip to content</a>
        <CartProvider>
          <Header announcement={settings.announcement} links={links} />
          <main id="main">{children}</main>
          <Footer categories={categories} />
        </CartProvider>
        <a href={waLink(SITE.whatsapp, "Hello Naturebliss!")} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp"
          className="fixed bottom-4 right-4 z-30 flex size-13 items-center justify-center rounded-full bg-[#1f6b45] text-white shadow-lg transition hover:scale-105">
          <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden><path d="M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1112 20.200zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.200c0 1.300.9 2.500 1 2.700a10 10 0 003.900 3.400c1.400.6 2 .7 2.700.6.4-.1 1.500-.6 1.700-1.200s.2-1.1.1-1.200z" /></svg>
        </a>
      </body>
    </html>
  );
}
