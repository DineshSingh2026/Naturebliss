export type Category = { slug: string; name: string; description: string | null; imageUrl: string | null };
export type Variant = { id: string; name: string | null; size: string | null; price: number; available: boolean };
export type Product = {
  id: string; slug: string; name: string; description: string;
  ingredients: string | null; benefits: string | null; directions: string | null;
  featured: boolean; favourite: boolean;
  category: { slug: string; name: string };
  images: { url: string; alt: string }[];
  variants: Variant[];
};
export type Settings = {
  announcement: string; promoText: string; heroHeading: string; heroSubtitle: string; heroImage: string;
  brandIntro: string; email: string; instagram: string; location: string; codEnabled: boolean; deliveryCharge: number | null;
  freeDeliveryAbove: number | null; deliveryByState: Record<string, number>;
};
export type CartLine = {
  variantId: string; slug: string; name: string; variant: string | null; size: string | null;
  price: number; available: boolean; image: string | null;
};
export type CartData = {
  lines: CartLine[]; codEnabled: boolean;
  deliveryCharge: number | null; freeDeliveryAbove: number | null; deliveryByState: Record<string, number>;
};
export type OrderView = {
  orderNumber: string; status: string; payment: "DIRECT" | "COD";
  discount: number; couponCode: string | null; courier: string | null; trackingNumber: string | null;
  subtotal: number; deliveryCharge: number | null; total: number | null;
  items: { name: string; size: string | null; quantity: number; lineTotal: number }[];
  message: string; whatsappUrl: string;
};
