import { orderMessage, type FullOrder } from "./whatsapp.service";

// Email alert through Resend's HTTPS API (Render's free plan blocks SMTP).
// Does nothing until RESEND_API_KEY is set, and never delays or fails an order.
export async function sendOrderAlert(order: FullOrder, to: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  try {
    const res = await fetch(process.env.EMAIL_API_URL ?? "https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.ALERT_FROM || "Naturebliss <onboarding@resend.dev>",
        to: [process.env.ALERT_EMAIL || to],
        subject: `New order ${order.orderNumber} – ${order.customerName}`,
        text: orderMessage(order),
      }),
    });
    if (!res.ok) console.error("Order alert rejected:", res.status, await res.text());
  } catch (e) {
    console.error("Order alert failed:", e instanceof Error ? e.message : e);
  }
}
