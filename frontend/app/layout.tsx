import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { SITE } from "@/lib/site";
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
