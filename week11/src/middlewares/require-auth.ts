import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../auth/jwt.ts";
import { HttpError } from "../errors.ts";

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw new HttpError(401, "Missing token");

  try {
    req.user = await verifyToken(header.slice("Bearer ".length));
  } catch {
    throw new HttpError(401, "Invalid or expired token");
  }
  next();
}