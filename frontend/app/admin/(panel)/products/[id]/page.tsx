"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { card, State, Title, Upload, useSave } from "@/components/admin/ui";
import { api, useApi } from "@/lib/admin";

type Variant = { id?: string; name: string; size: string; price: string; inStock: boolean; quantity: string };
type Form = {
  name: string; categoryId: string; description: string; ingredients: string; benefits: string; directions: string;
  featured: boolean; favourite: boolean; published: boolean; images: { url: string; alt: string }[]; variants: Variant[];
};
type Saved = {
  name: string; categoryId: string; description: string; ingredients: string | null; benefits: string | null; directions: string | null;
  featured: boolean; favourite: boolean; published: boolean; deletedAt: string | null; images: { url: string; alt: string }[];
  variants: { id: string; name: string | null; size: string | null; price: string; inventory: { inStock: boolean; quantity: number | null } | null }[];
};
const blankVariant: Variant = { name: "", size: "", price: "", inStock: true, quantity: "" };
const blank: Form = { name: "", categoryId: "", description: "", ingredients: "", benefits: "", directions: "", featured: false, favourite: false, published: true, images: [], variants: [blankVariant] };

export default function ProductEditor() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const categories = useApi<{ id: string; name: string }[]>("/categories");
  const existing = useApi<Saved>(isNew ? null : `/products/${id}`);
  const [form, setForm] = useState<Form | null>(isNew ? blank : null);
  const { saving, run, note } = useSave();

  useEffect(() => {
    const p = existing.data;
    if (!p) return;
    setForm({
      name: p.name, categoryId: p.categoryId, description: p.description, ingredients: p.ingredients ?? "", benefits: p.benefits ?? "",
      directions: p.directions ?? "", featured: p.featured, favourite: p.favourite, published: p.published,
      images: p.images.map((i) => ({ url: i.url, alt: i.alt })),
      variants: p.variants.map((v) => ({
        id: v.id, name: v.name ?? "", size: v.size ?? "", price: String(Number(v.price)),
        inStock: v.inventory?.inStock ?? true, quantity: v.inventory?.quantity?.toString() ?? "",
      })),
    });
  }, [existing.data]);

  if (!form || !categories.data) return <State error={existing.error || categories.error} loading />;
  const categoryId = form.categoryId || categories.data[0]?.id;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f!, [k]: v }));
  const setVariant = (n: number, patch: Partial<Variant>) => set("variants", form.variants.map((v, i) => (i === n ? { ...v, ...patch } : v)));
  const archived = !!existing.data?.deletedAt;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      ...form!,
      categoryId,
      variants: form!.variants.map((v) => ({ ...v, price: Number(v.price), quantity: v.quantity === "" ? null : Number(v.quantity) })),
    };
    await run(async () => {
      const r = await api<{ id: string }>(isNew ? "/products" : `/products/${id}`, isNew ? "POST" : "PUT", body);
      if (isNew) router.replace(`/admin/products/${r.id}`);
      else existing.reload();
    });
  }

  const text = (key: "description" | "ingredients" | "benefits" | "directions", title: string, hint?: string) => (
    <label className="block text-sm">{title}
      <textarea rows={3} required={key === "description"} maxLength={4000} value={form[key]} placeholder={hint} onChange={(e) => set(key, e.target.value)} className="field mt-1" />
    </label>
  );

  return (
    <form onSubmit={save}>
      <Title action={<Link href="/admin/products" className="text-sm underline">All products</Link>}>{isNew ? "Add product" : form.name}</Title>
      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <div className={`${card} space-y-4`}>
            <label className="block text-sm">Product name<input required maxLength={120} value={form.name} onChange={(e) => set("name", e.target.value)} className="field mt-1" /></label>
            <label className="block text-sm">Category
              <select value={categoryId} onChange={(e) => set("categoryId", e.target.value)} className="field mt-1">
                {categories.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            {text("description", "Description")}
            {text("ingredients", "Ingredients", "Only what is actually in the product")}
            {text("benefits", "Benefits", "Only claims you can support")}
            {text("directions", "How to use")}
          </div>
          <div className={card}>
            <h2 className="mb-3 text-xl">Price, size and stock</h2>
            {form.variants.map((v, n) => (
              <div key={v.id ?? n} className="mb-3 grid grid-cols-2 gap-2 border-b border-line pb-3 text-xs sm:grid-cols-4">
                <label>Option name<input value={v.name} placeholder="e.g. Burgundy" onChange={(e) => setVariant(n, { name: e.target.value })} className="field mt-1" /></label>
                <label>Size / weight<input value={v.size} placeholder="100 ml" onChange={(e) => setVariant(n, { size: e.target.value })} className="field mt-1" /></label>
                <label>Price (₹)<input required type="number" min="1" step="0.01" value={v.price} onChange={(e) => setVariant(n, { price: e.target.value })} className="field mt-1" /></label>
                <label>Stock count<input type="number" min="0" step="1" value={v.quantity} placeholder="Not tracked" onChange={(e) => setVariant(n, { quantity: e.target.value })} className="field mt-1" /></label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={v.inStock} onChange={(e) => setVariant(n, { inStock: e.target.checked })} /> In stock</label>
                {form.variants.length > 1 && <button type="button" className="text-left underline" onClick={() => set("variants", form.variants.filter((_, i) => i !== n))}>Remove option</button>}
              </div>
            ))}
            <button type="button" className="text-sm underline" onClick={() => set("variants", [...form.variants, blankVariant])}>+ Add another size or option</button>
          </div>
        </div>
        <div className="h-fit space-y-4">
          <div className={card}>
            <h2 className="mb-3 text-xl">Photos</h2>
            <div className="mb-3 grid grid-cols-3 gap-2">
              {form.images.map((img, n) => (
                <div key={img.url} className="text-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.alt} className="aspect-square w-full object-cover" />
                  {n === 0 ? <span className="text-moss">Main photo</span>
                    : <button type="button" className="underline" onClick={() => set("images", [img, ...form.images.filter((i) => i !== img)])}>Make main</button>}
                  <button type="button" className="block underline" onClick={() => set("images", form.images.filter((i) => i !== img))}>Remove</button>
                </div>
              ))}
            </div>
            {form.images.length < 8 && <Upload onDone={(url) => setForm((f) => ({ ...f!, images: [...f!.images, { url, alt: f!.name }] }))}>Add photo</Upload>}
          </div>
          <div className={`${card} space-y-2 text-sm`}>
            {([["published", "Visible on website"], ["featured", "Featured product"], ["favourite", "Customer favourite"]] as const).map(([k, t]) => (
              <label key={k} className="flex gap-2"><input type="checkbox" checked={form[k]} onChange={(e) => set(k, e.target.checked)} /> {t}</label>
            ))}
          </div>
          {note}
          <button className="btn w-full" disabled={saving}>{isNew ? "Create product" : "Save changes"}</button>
          {!isNew && !archived && (
            <button type="button" className="w-full text-sm text-red-700 underline" onClick={() => {
              if (confirm(`Archive "${form.name}"? It will be removed from the website.`)) run(async () => { await api(`/products/${id}`, "DELETE"); router.push("/admin/products"); });
            }}>Archive product</button>
          )}
          {archived && <p className="text-sm text-red-700">This product is archived. Restore it from the product list.</p>}
        </div>
      </div>
    </form>
  );
}
