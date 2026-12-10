import type { ErrorRequestHandler } from "express";

export class HttpError extends Error {
  constructor(public status: number, message: string, public field?: string) { super(message); }
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) { res.status(err.status).json({ error: err.message, field: err.field }); return; }
  if (err?.type === "entity.parse.failed") { res.status(400).json({ error: "Invalid request." }); return; }
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
};
