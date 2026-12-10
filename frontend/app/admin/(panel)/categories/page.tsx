"use client";
import { useState } from "react";
import { card, State, Title, Upload, useSave } from "@/components/admin/ui";
import { api, useApi } from "@/lib/admin";

type Category = { id?: string; name: string; description: string | null; imageUrl: string | null; enabled: boolean; sortOrder: number; _count?: { products: number } };

function Editor({ category, onSaved }: { category: Category; onSaved: () => void }) {
  const [c, setC] = useState(category);
  const { saving, run, note } = useSave();
  return (
    <form className={`${card} space-y-3 text-sm`} onSubmit={(e) => {
      e.preventDefault();
      const body = { name: c.name, description: c.description ?? "", imageUrl: c.imageUrl, enabled: c.enabled, sortOrder: c.sortOrder };
      run(async () => {
        await api(c.id ? `/categories/${c.id}` : "/categories", c.id ? "PUT" : "POST", body);
        if (!c.id) setC(category);
        onSaved();
      });
    }}>
      <h2 className="text-xl">{c.id ? category.name : "New category"}{c._count && <span className="ml-2 font-sans text-xs text-ink/60">{c._count.products} products</span>}</h2>
      <label className="block">Name<input required value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} className="field mt-1" /></label>
      <label className="block">Description<textarea rows={2} value={c.description ?? ""} onChange={(e) => setC({ ...c, description: e.target.value })} className="field mt-1" /></label>
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {c.imageUrl && <img src={c.imageUrl} alt="" className="size-16 object-cover" />}
        <Upload onDone={(imageUrl) => setC((v) => ({ ...v, imageUrl }))} />
      </div>
      <div className="flex gap-4">
        <label className="flex items-center gap-2"><input type="checkbox" checked={c.enabled} onChange={(e) => setC({ ...c, enabled: e.target.checked })} /> Shown on website</label>
        <label className="flex items-center gap-2">Order<input type="number" min="0" value={c.sortOrder} onChange={(e) => setC({ ...c, sortOrder: Number(e.target.value) })} className="field !w-20 !py-1" /></label>
      </div>
      {note}
      <button className="btn !py-2" disabled={saving}>{c.id ? "Save" : "Create"}</button>
    </form>
  );
}

export default function Categories() {
  const { data, error, reload } = useApi<Category[]>("/categories");
  return (
    <>
      <Title>Categories</Title>
      <State error={error} loading={!data} />
      {data && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((c) => <Editor key={c.id} category={c} onSaved={reload} />)}
          <Editor category={{ name: "", description: "", imageUrl: null, enabled: true, sortOrder: data.length }} onSaved={reload} />
        </div>
      )}
    </>
  );
}
