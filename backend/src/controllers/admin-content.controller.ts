import type { Request, Response } from "express";
import { db } from "../db";
import { audit } from "../middleware/auth";
import { rawSettings } from "../services/catalog.service";
import { parse, settingsSchema } from "../validators/admin.validator";

export const readSettings = async (_req: Request, res: Response) => { res.json(await rawSettings()); };

export const saveSettings = async (req: Request, res: Response) => {
  const entries = Object.entries(parse(settingsSchema, req.body));
  await db.$transaction(entries.map(([key, value]) =>
    db.websiteSetting.upsert({ where: { key }, update: { value }, create: { key, value } })));
  await audit(res, "update", "settings");
  res.json({ ok: true });
};

export const auditLog = async (_req: Request, res: Response) => {
  res.json(await db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { admin: { select: { email: true } } } }));
};
