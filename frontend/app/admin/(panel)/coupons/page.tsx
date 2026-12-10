"use client";
import { card, State, Title, useSave } from "@/components/admin/ui";
import { api, useApi } from "@/lib/admin";
import { inr } from "@/lib/site";

type Coupon = { id: string; code: string; type: "PERCENT" | "FLAT"; value: string; minSubtotal: string; maxUses: number | null; uses: number; expiresAt: string | null; active: boolean };

const day = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) : "");

function CouponForm({ coupon, onDone }: { coupon?: Coupon; onDone: () => void }) {
  const { saving, run, note } = useSave();
  return (
    <form className={`${card} space-y-3 text-sm`} onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const f = new FormData(form);
      const body = {
        code: f.get("code"), type: f.get("type"), value: Number(f.get("value")), minSubtotal: Number(f.get("minSubtotal") || 0),
        maxUses: f.get("maxUses") ? Number(f.get("maxUses")) : null, expiresAt: f.get("expiresAt") || null, active: f.has("active"),
      };
      if (await run(() => api(coupon ? `/coupons/${coupon.id}` : "/coupons", coupon ? "PUT" : "POST", body))) { if (!coupon) form.reset(); onDone(); }
    }}>
      <h2 className="text-xl">{coupon ? `${coupon.code} · used ${coupon.uses} ${coupon.uses === 1 ? "time" : "times"}` : "New coupon"}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">Code<input name="code" required pattern="[A-Za-z0-9]{3,20}" defaultValue={coupon?.code} className="field mt-1 uppercase" /></label>
        <label className="block">Type
          <select name="type" defaultValue={coupon?.type ?? "PERCENT"} className="field mt-1"><option value="PERCENT">Percentage off</option><option value="FLAT">Rupees off</option></select>
        </label>
        <label className="block">Value<input name="value" type="number" required min="0.01" step="0.01" defaultValue={coupon ? Number(coupon.value) : ""} className="field mt-1" /></label>
        <label className="block">Minimum subtotal ({inr(0).charAt(0)})<input name="minSubtotal" type="number" min="0" step="0.01" defaultValue={coupon ? Number(coupon.minSubtotal) : 0} className="field mt-1" /></label>
        <label className="block">Total uses allowed<input name="maxUses" type="number" min="1" step="1" defaultValue={coupon?.maxUses ?? ""} placeholder="No limit" className="field mt-1" /></label>
        <label className="block">Valid until<input name="expiresAt" type="date" defaultValue={day(coupon?.expiresAt ?? null)} className="field mt-1" /></label>
      </div>
      <label className="flex items-center gap-2"><input name="active" type="checkbox" defaultChecked={coupon?.active ?? true} />Active</label>
      {note}
      <button className="btn !py-2" disabled={saving}>{coupon ? "Save" : "Create coupon"}</button>
    </form>
  );
}

export default function Coupons() {
  const { data, error, reload } = useApi<Coupon[]>("/coupons");
  return (
    <>
      <Title>Coupons</Title>
      <State error={error} loading={!data} />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <CouponForm onDone={reload} />
        {data?.map((c) => <CouponForm key={c.id} coupon={c} onDone={reload} />)}
      </div>
    </>
  );
}
