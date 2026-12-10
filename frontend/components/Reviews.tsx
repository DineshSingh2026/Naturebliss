"use client";
import { useEffect, useState } from "react";

type Review = { id: string; name: string; rating: number; text: string; createdAt: string };
const stars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

export default function Reviews({ slug }: { slug: string }) {
  const [list, setList] = useState<Review[]>([]);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/products/${slug}/reviews`).then((r) => (r.ok ? r.json() : [])).then(setList).catch(() => {});
  }, [slug]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    setState("sending"); setError("");
    try {
      const res = await fetch(`/api/products/${slug}/reviews`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, rating: Number(f.rating) }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error);
      setState("sent");
    } catch (err) {
      setState("idle");
      setError((err as Error).message || "Could not send your review. Please try again.");
    }
  }

  const average = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
  return (
    <section className="wrap border-t border-line py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl">Customer reviews</h2>
          <p className="mt-1 text-sm text-ink/70">
            {list.length ? <><span className="text-gold">{stars(Math.round(average))}</span> {average.toFixed(1)} from {list.length} {list.length === 1 ? "review" : "reviews"}</> : "No reviews yet."}
          </p>
        </div>
        {state !== "sent" && !open && <button type="button" className="btn btn-outline" onClick={() => setOpen(true)}>Write a review</button>}
      </div>

      {state === "sent" && <p role="status" className="mt-5 bg-mist p-4 text-sm">Thank you. Your review will appear once Naturebliss has checked it.</p>}
      {open && state !== "sent" && (
        <form onSubmit={submit} className="mt-5 grid max-w-xl gap-3">
          <label className="text-sm">Your name<input name="name" required minLength={2} maxLength={60} className="field mt-1" /></label>
          <label className="text-sm">Rating
            <select name="rating" defaultValue="5" className="field mt-1">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{stars(n)} ({n})</option>)}</select>
          </label>
          <label className="text-sm">Your review<textarea name="text" required minLength={5} maxLength={600} rows={4} className="field mt-1" /></label>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button className="btn" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Submit review"}</button>
        </form>
      )}

      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {list.map((r) => (
          <li key={r.id} className="border border-line bg-white p-5">
            <p className="text-gold" aria-label={`${r.rating} out of 5`}>{stars(r.rating)}</p>
            <p className="mt-2 text-sm leading-relaxed break-words">{r.text}</p>
            <p className="eyebrow mt-3">{r.name}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
