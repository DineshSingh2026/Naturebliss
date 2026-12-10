import type { Metadata } from "next";
import EnquiryForm from "@/components/EnquiryForm";
import { getSettings } from "@/lib/api";
import { SITE, waLink } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "Contact Naturebliss on WhatsApp, email or Instagram.", alternates: { canonical: "/contact" } };

export default async function Contact() {
  const s = await getSettings();
  const rows = [
    ["WhatsApp", `+${SITE.whatsapp.slice(0, 2)} ${SITE.whatsapp.slice(2)}`, waLink(SITE.whatsapp, "Hello Naturebliss!")],
    ["Email", s.email, `mailto:${s.email}`],
    ["Instagram", "@the_nature.bliss", s.instagram],
  ];
  return (
    <div className="wrap grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
      <div className="hero-in min-w-0">
        <p className="eyebrow">Contact</p>
        <h1 className="mt-3 text-4xl leading-[1.05] sm:text-5xl lg:text-6xl" style={{ "--i": 1 } as React.CSSProperties}>We’d love to <em className="text-moss">hear from you</em></h1>
        <dl className="mt-10 border-t border-line" style={{ "--i": 2 } as React.CSSProperties}>
          {rows.map(([k, v, href]) => (
            <div key={k} className="border-b border-line py-4"><dt className="eyebrow">{k}</dt><dd className="mt-1 break-words"><a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center font-serif text-xl underline decoration-line underline-offset-4 transition-colors hover:text-moss hover:decoration-gold sm:text-2xl">{v}</a></dd></div>
          ))}
          <div className="border-b border-line py-4"><dt className="eyebrow">Location</dt><dd className="mt-2 leading-relaxed">{s.location}</dd></div>
        </dl>
      </div>
      <div data-reveal className="h-fit border border-line bg-mist p-5 sm:p-10"><h2 className="text-3xl sm:text-4xl">Send an enquiry</h2><p className="mb-6 mt-2 text-sm text-ink/70">Your message opens in WhatsApp, ready to send.</p><EnquiryForm whatsapp={SITE.whatsapp} /></div>
    </div>
  );
}
