import rateLimit from "express-rate-limit";

export const orderLimit = rateLimit({
  windowMs: 10 * 60_000,
  limit: Number(process.env.ORDER_RATE_LIMIT ?? 20),
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many attempts. Please wait a few minutes or message us on WhatsApp." },
});
