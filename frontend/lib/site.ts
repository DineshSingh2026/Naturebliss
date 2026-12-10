export const SITE = {
  name: "Naturebliss",
  url: process.env.SITE_URL ?? process.env.RENDER_EXTERNAL_URL ?? "http://localhost:3000",
  email: "thenature.bliss@gmail.com",
  instagram: "https://www.instagram.com/the_nature.bliss",
  location: "Hussainialam, Hyderabad, Telangana, India",
  // Server components only; pass to client components as a prop.
  whatsapp: (process.env.WHATSAPP_NUMBER ?? "").replace(/\D/g, ""),
};

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const waLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
