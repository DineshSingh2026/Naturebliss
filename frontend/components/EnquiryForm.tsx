"use client";
import { waLink } from "@/lib/site";

export default function EnquiryForm({ whatsapp }: { whatsapp: string }) {
  return (
    <form className="mx-auto grid max-w-xl gap-3 text-left" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      window.open(waLink(whatsapp, `Hello Naturebliss, I am ${f.get("name")}.\n\n${f.get("message")}`), "_blank", "noopener");
    }}>
      <input name="name" required maxLength={80} placeholder="Your name" aria-label="Your name" className="field" />
      <textarea name="message" required maxLength={600} rows={4} placeholder="Ask about a product, bulk order or gifting" aria-label="Your question" className="field" />
      <button className="btn">Send on WhatsApp</button>
    </form>
  );
}
