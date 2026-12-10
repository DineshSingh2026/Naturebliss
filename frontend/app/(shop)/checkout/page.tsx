import type { Metadata } from "next";
import CheckoutForm from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return <div className="wrap py-10 sm:py-14"><p className="eyebrow">Almost there</p><h1 className="mb-6 mt-2 text-4xl sm:mb-10 sm:text-5xl">Checkout</h1><CheckoutForm /></div>;
}
