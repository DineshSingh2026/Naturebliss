"use client";
import { useEffect, useState } from "react";
import { card, State, Title, Upload, useSave } from "@/components/admin/ui";
import { api, useApi } from "@/lib/admin";

const GROUPS: [string, [string, string, boolean?][]][] = [
  ["Homepage", [["announcement", "Announcement bar"], ["promoText", "Promotional message (empty hides it)"], ["heroHeading", "Main heading"], ["heroSubtitle", "Subtitle", true], ["brandIntro", "Brand introduction", true]]],
  ["Contact details", [["email", "Email"], ["instagram", "Instagram link"], ["location", "Location"]]],
  ["Delivery and payment", [["deliveryCharge", "Standard delivery charge in ₹ (empty = “To be confirmed”)"], ["freeDeliveryAbove", "Free delivery for subtotals of ₹ or more (empty = never)"], ["deliveryByState", "Different charge by state, e.g. Telangana=50, Maharashtra=90", true]]],
];

export default function Content() {
  const { data, error } = useApi<Record<string, string>>("/settings");
  const [form, setForm] = useState<Record<string, string> | null>(null);
  const { saving, run, note } = useSave();
  useEffect(() => { if (data) setForm(data); }, [data]);
  if (!form) return <State error={error} loading />;
  const set = (k: string, v: string) => setForm((f) => ({ ...f!, [k]: v }));
  return (
    <form onSubmit={(e) => { e.preventDefault(); run(() => api("/settings", "PUT", form)); }}>
      <Title>Website content</Title>
      <div className="grid items-start gap-4 xl:grid-cols-2 xl:grid-rows-[auto_1fr]">
        {GROUPS.map(([title, fields]) => (
          <div key={title} className={`${card} space-y-3 text-sm ${title === "Homepage" ? "xl:row-span-2" : ""}`}>
            <h2 className="text-xl">{title}</h2>
            {fields.map(([key, name, long]) => (
              <label key={key} className="block">{name}
                {long ? <textarea rows={5} value={form[key]} onChange={(e) => set(key, e.target.value)} className="field mt-1" />
                  : <input value={form[key]} onChange={(e) => set(key, e.target.value)} className="field mt-1" />}
              </label>
            ))}
            {title === "Homepage" && (
              <div>
                <p className="mb-2">Main banner photo</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.heroImage} alt="Current banner" className="mb-2 h-32 object-cover" />
                <Upload onDone={(url) => set("heroImage", url)}>Replace banner</Upload>
              </div>
            )}
            {title === "Delivery and payment" && (
              <label className="flex gap-2"><input type="checkbox" checked={form.codEnabled !== "false"} onChange={(e) => set("codEnabled", String(e.target.checked))} /> Offer Cash on Delivery</label>
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        <p className="text-xs text-ink/60">Featured products are chosen on each product’s page. The WhatsApp number is set in the hosting settings.</p>
        {note}
        <button className="btn" disabled={saving}>Save changes</button>
      </div>
    </form>
  );
}
