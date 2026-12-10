import type { Metadata } from "next";
import CartView from "@/components/CartView";

export const metadata: Metadata = { title: "Shopping cart", robots: { index: false } };

export default function CartPage() {
  return <div className="wrap py-10"><h1 className="mb-8 text-4xl">Shopping cart</h1><CartView /></div>;
}
