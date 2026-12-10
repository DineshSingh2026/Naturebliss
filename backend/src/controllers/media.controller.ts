import type { Request, Response } from "express";
import sharp from "sharp";
import { db } from "../db";
import { audit } from "../middleware/auth";
import { HttpError } from "../middleware/error";

export const upload = async (req: Request, res: Response) => {
  if (!Buffer.isBuffer(req.body) || !req.body.length) throw new HttpError(400, "Choose a JPG, PNG or WebP image.");
  let data: Buffer;
  try {
    // Re-encoding verifies it really is an image and strips location metadata.
    const img = sharp(req.body, { limitInputPixels: 40_000_000 });
    if (!["jpeg", "png", "webp"].includes((await img.metadata()).format ?? "")) throw new Error();
    data = await img.rotate().resize(1400, 1400, { fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  } catch {
    throw new HttpError(400, "That file is not a usable JPG, PNG or WebP image.");
  }
  const m = await db.media.create({ data: { data: new Uint8Array(data) }, select: { id: true } });
  await audit(res, "upload", "media", m.id);
  res.status(201).json({ url: `/api/media/${m.id}` });
};

export const media = async (req: Request, res: Response) => {
  const m = await db.media.findUnique({ where: { id: String(req.params.id) } });
  if (!m) throw new HttpError(404, "Image not found.");
  res.set({ "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" }).send(Buffer.from(m.data));
};
