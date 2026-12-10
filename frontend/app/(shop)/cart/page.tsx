import type { Metadata } from "next";
import CartView from "@/components/CartView";

export const metadata: Metadata = { title: "Shopping cart", robots: { index: false } };

export default function CartPage() {
  return <div className="wrap py-10 sm:py-14"><p className="eyebrow">Your selection</p><h1 className="mb-6 mt-2 text-4xl sm:mb-10 sm:text-5xl">Shopping cart</h1><CartView /></div>;
}
