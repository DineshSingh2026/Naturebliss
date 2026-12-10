// Genuine WhatsApp messages from customers (shared by the business), lightly punctuated.
// Names are omitted. Messages making medical or hair-growth claims are deliberately left out.
export const TESTIMONIALS = [
  { about: "Handmade soaps", text: "Your homemade soaps are really very nice, they are gentle, smell natural and make the skin smooth." },
  { about: "Shampoo", text: "This shampoo gently cleans my hair without making it dry. After a few washes, my hair felt softer and more manageable." },
  { about: "Hair oil", text: "I used this oil a couple of times and found it really good. It feels light and leaves the hair soft and manageable." },
  { about: "Shampoo & conditioner", text: "Used shampoo and conditioner. Hairs got smooth and feels amazing. Will be continue to use your products." },
  { about: "Rice aloe soap", text: "After every wash, my skin feels clean, smooth, and refreshed. The fragrance is mild and pleasant too." },
  { about: "Soap", text: "Soap was very good and soft to use, just loved it." },
];

export const POLICIES: Record<string, { title: string; body: string[] }> = {
  shipping: { title: "Shipping & Delivery", body: [
    "Naturebliss delivers across India and packs every order securely.",
    "Delivery charges depend on your location and order value. Checkout shows the charge where it is set; otherwise it, and the expected delivery time, are confirmed with you on WhatsApp before your order is accepted.",
  ] },
  payment: { title: "Payment", body: [
    "This website does not collect online payments, card details or UPI credentials.",
    "Choose Direct Payment (coordinate with the Naturebliss owner) or Cash on Delivery, which is subject to business confirmation and delivery availability.",
  ] },
  returns: { title: "Returns & Concerns", body: [
    "If anything is wrong with your order, such as a damaged or incorrect item, message us on WhatsApp with your order ID and photographs as soon as you receive it.",
    "Please confirm return or replacement terms with us before placing your order.",
  ] },
  privacy: { title: "Privacy", body: [
    "We collect your name, phone number, delivery address and optional email only to process and deliver your order and to contact you about it.",
    "Your cart is stored in your own browser. We keep anonymous daily counts of page visits, without cookies or personal details. Reviews you submit are shown with the name you enter, after approval. We do not sell your information. To have your details corrected or deleted, email thenaturebliss.nikita@gmail.com.",
  ] },
  terms: { title: "Terms of Use", body: [
    "Submitting the checkout form places an order request. An order is confirmed only after Naturebliss confirms it with you.",
    "Prices are in Indian Rupees and may change. Individual experiences with beauty products vary; please patch test before use and ask us for ingredient details if you have allergies or sensitive skin.",
  ] },
};
