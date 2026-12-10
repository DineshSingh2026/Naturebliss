import type { AdminRole } from "@prisma/client";
import type { Request, RequestHandler, Response } from "express";
import { createHash, randomBytes } from "node:crypto";
import { db } from "../db";
import { HttpError } from "./error";

const COOKIE = "nb_admin";
const HOURS = 12;
const hash = (t: string) => createHash("sha256").update(t).digest("hex");
const token = (req: Request) => req.headers.cookie?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([\\w-]+)`))?.[1];
const cookie = (value: string, maxAge: number) => {
  const secure = process.env.RENDER || process.env.SITE_URL?.startsWith("https") ? "; Secure" : "";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
};

export async function startSession(res: Response, adminId: string) {
  const value = randomBytes(32).toString("base64url");
  await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db.session.create({ data: { tokenHash: hash(value), adminId, expiresAt: new Date(Date.now() + HOURS * 3600_000) } });
  res.setHeader("Set-Cookie", cookie(value, HOURS * 3600));
}

export async function endSession(req: Request, res: Response) {
  const value = token(req);
  if (value) await db.session.deleteMany({ where: { tokenHash: hash(value) } });
  res.setHeader("Set-Cookie", cookie("", 0));
}

export const requireAdmin: RequestHandler = async (req, res, next) => {
  const value = token(req);
  const session = value ? await db.session.findUnique({ where: { tokenHash: hash(value) }, include: { admin: true } }) : null;
  if (!session || session.expiresAt < new Date()) throw new HttpError(401, "Please sign in.");
  res.locals.admin = { id: session.admin.id, email: session.admin.email, role: session.admin.role };
  res.set("Cache-Control", "no-store");
  next();
};

export const requireRole = (role: AdminRole): RequestHandler => (_req, res, next) => {
  if (res.locals.admin?.role !== role) throw new HttpError(403, "Only the owner can do this.");
  next();
};

// Cross-site forms cannot set custom headers, and no CORS is enabled.
export const requireAdminHeader: RequestHandler = (req, _res, next) => {
  if (req.method !== "GET" && req.headers["x-admin"] !== "1") throw new HttpError(403, "Request blocked.");
  next();
};

export const audit = (res: Response, action: string, entity: string, entityId?: string) =>
  db.auditLog.create({ data: { adminId: res.locals.admin?.id, action, entity, entityId } });
