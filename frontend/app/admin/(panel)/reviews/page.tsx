"use client";
import { Badge, card, State, Title } from "@/components/admin/ui";
import { api, useApi, when } from "@/lib/admin";

type Review = { id: string; name: string; rating: number; text: string; status: "PENDING" | "APPROVED" | "REJECTED"; createdAt: string; product: { name: string } };

export default function Reviews() {
  const { data, error, reload } = useApi<Review[]>("/reviews");
  const set = (id: string, status: Review["status"]) => api(`/reviews/${id}`, "PUT", { status }).then(reload).catch((e) => alert(e.message));
  return (
    <>
      <Title>Reviews</Title>
      <p className="-mt-4 mb-6 text-sm text-ink/70">Only approved reviews appear on the website.</p>
      <State error={error} loading={!data} />
      {data?.length === 0 && <p className={`${card} text-sm`}>No reviews yet.</p>}
      <ul className="space-y-3">
        {data?.map((r) => (
          <li key={r.id} className={`${card} text-sm`}>
            <p className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium">{r.product.name}</span><Badge value={r.status} /></p>
            <p className="mt-1 text-gold">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</p>
            <p className="mt-2 break-words">{r.text}</p>
            <p className="mt-2 text-xs text-ink/60">{r.name} · {when(r.createdAt)}</p>
            <div className="mt-3 flex gap-2">
              {r.status !== "APPROVED" && <button className="btn !px-4 !py-2" onClick={() => set(r.id, "APPROVED")}>Approve</button>}
              {r.status !== "REJECTED" && <button className="btn btn-outline !px-4 !py-2" onClick={() => set(r.id, "REJECTED")}>{r.status === "APPROVED" ? "Hide" : "Reject"}</button>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
