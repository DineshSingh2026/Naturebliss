"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deliveryFor, STATES } from "@/lib/pricing";
import { inr } from "@/lib/site";
import { EmptyCart, Totals, useLiveCart } from "./CartView";

const KEY = "naturebliss-checkout";

// One key per distinct submission: retries and double clicks reuse it, so only one order is created.
function idempotencyKey(fingerprint: string) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    if (saved?.fingerprint === fingerprint) return saved.key as string;
  } catch {}
  const key = crypto.randomUUID?.() ?? "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16));
  sessionStorage.setItem(KEY, JSON.stringify({ fingerprint, key }));
  return key;
}

function Field({ label, name, error, optional, wide, ...input }:
  { label: string; name: string; error?: string; optional?: boolean; wide?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block text-sm ${wide ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block">{label}{optional && <span className="text-ink/60"> (optional)</span>}</span>
      <input name={name} required={!optional} aria-invalid={!!error} className={`field ${error ? "!border-red-600" : ""}`} {...input} />
      {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
    </label>
  );
}

export default function CheckoutForm() {
  const { items, rows, loading, error, blocked, subtotal, data, clear, refresh } = useLiveCart();
  const [problem, setProblem] = useState<{ message: string; field?: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [placed, setPlaced] = useState(false);
  const busy = useRef(false);
  const router = useRouter();
  const [state, setState] = useState("");
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; subtotal: number } | null>(null);
  const [couponError, setCouponError] = useState("");

  if (placed) return <p className="animate-pulse py-20 text-center text-sm" role="status">Order saved. Opening WhatsApp…</p>;
  if (loading) return <p className="animate-pulse py-20 text-center text-sm text-ink/70" role="status">Loading checkout…</p>;
  if (!rows.length) return <EmptyCart />;
  if (error) return <div className="py-20 text-center" role="alert"><p>We couldn’t load checkout.</p><button className="btn mt-4" onClick={refresh}>Try again</button></div>;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setSending(true);
    setProblem(null);
    const customer = Object.fromEntries(new FormData(e.currentTarget));
    const key = idempotencyKey(JSON.stringify([customer, items, applied?.code]));
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idempotencyKey: key, customer, items, expectedSubtotal: subtotal, couponCode: applied?.code }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setProblem({ message: body.error ?? "We could not save your order. Please try again.", field: body.field });
        if (res.status === 409) await refresh();
      } else {
        setPlaced(true);
        sessionStorage.removeItem(KEY);
        clear();
        router.push(`/order/${body.orderNumber}?key=${body.key}&send=1`);
        return;
      }
    } catch {
      setProblem({ message: "Network problem. Check your connection and submit again – you won’t be ordered twice." });
    }
    busy.current = false;
    setSending(false);
  }

  async function applyCoupon() {
    setCouponError("");
    if (!code.trim()) return;
    try {
      const res = await fetch("/api/coupons/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, subtotal }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error);
      setCoupon({ ...body, subtotal });
    } catch (e) {
      setCoupon(null);
      setCouponError((e as Error).message || "Could not check that coupon.");
    }
  }
  // A coupon checked against a different cart total must be applied again.
  const applied = coupon && coupon.subtotal === subtotal ? coupon : null;

  const err = (f: string) => (problem?.field === f ? problem.message : undefined);
  return (
    <form onSubmit={submit} className="animate-fade grid gap-8 lg:grid-cols-[1.7fr_1fr] lg:gap-12">
      <div className="space-y-10">
        <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2">
          <legend className="mb-5 flex items-center gap-3 font-serif text-2xl sm:text-3xl"><span className="flex size-7 items-center justify-center rounded-full border border-gold font-sans text-xs text-moss">1</span>Your details</legend>
          <Field label="Full name" name="name" autoComplete="name" error={err("name")} wide />
          <Field label="Mobile number" name="phone" type="tel" inputMode="numeric" autoComplete="tel" error={err("phone")} />
          <Field label="Email" name="email" type="email" autoComplete="email" optional error={err("email")} />
          <Field label="House / building details" name="house" autoComplete="address-line1" error={err("house")} wide />
          <Field label="Street / area" name="street" autoComplete="address-line2" error={err("street")} wide />
          <Field label="City" name="city" autoComplete="address-level2" error={err("city")} />
          <label className="block text-sm">
            <span className="mb-1.5 block">State</span>
            <select name="state" required value={state} onChange={(e) => setState(e.target.value)} autoComplete="address-level1" className="field">
              <option value="" disabled>Select your state</option>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
            {err("state") && <span className="mt-1 block text-xs text-red-700">{err("state")}</span>}
          </label>
          <Field label="PIN code" name="pincode" inputMode="numeric" maxLength={6} autoComplete="postal-code" error={err("pincode")} />
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1.5 block">Delivery instructions <span className="text-ink/60">(optional)</span></span>
            <textarea name="notes" maxLength={500} rows={3} className="field" />
          </label>
        </fieldset>
        <fieldset className="min-w-0 space-y-3">
          <legend className="mb-5 flex items-center gap-3 font-serif text-2xl sm:text-3xl"><span className="flex size-7 items-center justify-center rounded-full border border-gold font-sans text-xs text-moss">2</span>Payment preference</legend>
          {[
            ["DIRECT", "Direct payment", "You will coordinate payment directly with the Naturebliss owner."],
            ...(data?.codEnabled ? [["COD", "Cash on Delivery", "Subject to business confirmation and delivery availability."]] : []),
          ].map(([value, title, hint], i) => (
            <label key={value} className="flex cursor-pointer gap-3 border border-line bg-white p-4 transition-[border-color,box-shadow] duration-300 hover:border-sage has-[:checked]:border-forest has-[:checked]:shadow-[inset_0_0_0_1px_var(--color-forest)]">
              <input type="radio" name="payment" value={value} defaultChecked={i === 0} className="mt-1 accent-forest" />
              <span><span className="block text-sm font-medium">{title}</span><span className="text-xs text-ink/70">{hint}</span></span>
            </label>
          ))}
          <p className="text-xs text-ink/70">No payment is taken on this website. We never ask for card or UPI details here.</p>
        </fieldset>
      </div>
      <aside className="h-fit border border-line bg-sand p-5 sm:p-7 lg:sticky lg:top-24">
        <h2 className="mb-4 text-2xl">Your order</h2>
        <ul className="mb-4 space-y-2 border-b border-line pb-4 text-sm">
          {rows.map((r) => <li key={r.variantId} className="flex justify-between gap-3"><span className="min-w-0">{r.line?.name ?? "Unavailable item"} × {r.quantity}</span><span>{r.line?.available ? inr(r.line.price * r.quantity) : "—"}</span></li>)}
        </ul>
        <div className="mb-4 flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyCoupon(); } }}
            placeholder="Coupon code" aria-label="Coupon code" maxLength={30} className="field min-w-0" />
          <button type="button" className="btn btn-outline !px-4" onClick={applyCoupon}>Apply</button>
        </div>
        {applied && <p role="status" className="mb-3 text-xs text-moss">{applied.code} applied. <button type="button" className="underline" onClick={() => { setCoupon(null); setCode(""); }}>Remove</button></p>}
        {couponError && <p role="alert" className="mb-3 text-xs text-red-700">{couponError}</p>}
        <Totals subtotal={subtotal} delivery={deliveryFor(data, subtotal, state)} discount={applied?.discount} />
        {problem && <p role="alert" className="mt-4 border border-red-300 bg-red-50 p-3 text-sm text-red-800">{problem.message}</p>}
        <button className="btn mt-5 w-full" disabled={sending || blocked}>{sending ? "Saving order…" : "Place order on WhatsApp"}</button>
        <p className="mt-3 text-xs text-ink/70">{blocked ? "Remove unavailable items from your cart first." : "Your order is submitted for confirmation. It is confirmed only after we reply."}</p>
      </aside>
    </form>
  );
}
