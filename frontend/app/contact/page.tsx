import type { Metadata } from "next";
import EnquiryForm from "@/components/EnquiryForm";
import { SITE, waLink } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "Contact Naturebliss on WhatsApp, email or Instagram.", alternates: { canonical: "/contact" } };

export default function Contact() {
  const rows = [
    ["WhatsApp", `+${SITE.whatsapp.slice(0, 2)} ${SITE.whatsapp.slice(2)}`, waLink(SITE.whatsapp, "Hello Naturebliss!")],
    ["Email", SITE.email, `mailto:${SITE.email}`],
    ["Instagram", "@the_nature.bliss", SITE.instagram],
  ];
  return (
    <div className="wrap grid gap-12 py-12 lg:grid-cols-2">
      <div>
        <p className="eyebrow">Contact</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">We’d love to hear from you</h1>
        <dl className="mt-8 border-t border-line">
          {rows.map(([k, v, href]) => (
            <div key={k} className="border-b border-line py-4"><dt className="eyebrow">{k}</dt><dd className="mt-1 break-words"><a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{v}</a></dd></div>
          ))}
          <div className="border-b border-line py-4"><dt className="eyebrow">Location</dt><dd className="mt-1">{SITE.location}</dd></div>
        </dl>
      </div>
      <div className="h-fit bg-mist p-6 sm:p-10"><h2 className="mb-5 text-3xl">Send an enquiry</h2><EnquiryForm whatsapp={SITE.whatsapp} /></div>
    </div>
  );
}
