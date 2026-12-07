import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { HttpError } from "../errors.ts";
import { Prisma } from "../generated/prisma/client.ts";
import { isWriteConflict } from "../db-errors.ts";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  // 1. Zod validation ไม่ผ่าน → 400 พร้อมบอกว่า field ไหนผิด
  if (err instanceof z.ZodError) {
    return res.status(400).json({
      error: "Validation failed",
      details: err.issues.map((i) => ({ path: i.path.map(String).join("."), message: i.message })),
    });
  }
  // 2. error ที่เรา throw เอง (404, 409, ...)
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  // 3. JSON ผิดรูปแบบ
  if (err instanceof SyntaxError && "status" in err && err.status === 400) {
    return res.status(400).json({ error: "Invalid JSON" });
  }

  // 4. error จาก database (Prisma)
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") return res.status(404).json({ error: "Not found" });
    if (err.code === "P2002") return res.status(409).json({ error: "Already exists" });
    if (err.code === "P2034") return res.status(409).json({ error: "Conflict, please try again" });
  }

  if (isWriteConflict(err)) {
    return res.status(409).json({ error: "Conflict, please try again" });
  }

  // ถ. อื่น ๆ = บั๊กของเรา
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
}