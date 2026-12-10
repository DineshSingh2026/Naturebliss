import { Prisma } from "@prisma/client";
import type { Request, Response } from "express";
import { db } from "../db";
import { audit, endSession, startSession } from "../middleware/auth";
import { HttpError } from "../middleware/error";
import { hashPassword, verifyPassword } from "../services/password";
import { loginSchema, parse, passwordSchema, userSchema } from "../validators/admin.validator";

const dummy = hashPassword("timing-equaliser");

export const login = async (req: Request, res: Response) => {
  const { email, password } = parse(loginSchema, req.body);
  const user = await db.adminUser.findUnique({ where: { email } });
  if (!verifyPassword(password, user?.passwordHash ?? dummy) || !user) throw new HttpError(401, "Wrong email or password.");
  await startSession(res, user.id);
  res.locals.admin = user;
  await audit(res, "login", "admin", user.id);
  res.json({ ok: true });
};

export const logout = async (req: Request, res: Response) => { await endSession(req, res); res.json({ ok: true }); };
export const me = (_req: Request, res: Response) => { res.json(res.locals.admin); };

export const changePassword = async (req: Request, res: Response) => {
  const { current, next } = parse(passwordSchema, req.body);
  const id = res.locals.admin.id;
  const user = await db.adminUser.findUniqueOrThrow({ where: { id } });
  if (!verifyPassword(current, user.passwordHash)) throw new HttpError(400, "Current password is wrong.");
  await db.adminUser.update({ where: { id }, data: { passwordHash: hashPassword(next) } });
  await db.session.deleteMany({ where: { adminId: id } });
  await startSession(res, id);
  await audit(res, "password-change", "admin", id);
  res.json({ ok: true });
};

export const listUsers = async (_req: Request, res: Response) => {
  res.json(await db.adminUser.findMany({ select: { id: true, email: true, role: true }, orderBy: { createdAt: "asc" } }));
};

export const createUser = async (req: Request, res: Response) => {
  const { email, password, role } = parse(userSchema, req.body);
  try {
    const u = await db.adminUser.create({ data: { email, role, passwordHash: hashPassword(password) } });
    await audit(res, "create", "admin", u.id);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") throw new HttpError(409, "That email already has an account.");
    throw e;
  }
  res.status(201).json({ ok: true });
};

export const deleteUser = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (id === res.locals.admin.id) throw new HttpError(400, "You cannot remove yourself.");
  await db.adminUser.delete({ where: { id } });
  await audit(res, "delete", "admin", id);
  res.json({ ok: true });
};
