import { Router } from "express";
import { prisma } from "../db.ts";
import { cached } from "../cache.ts";

export const adminRouter = Router();

adminRouter.get("/stats", async (_req, res) => {
  const stats = await cached("admin:stats", 30, async () => {
    const [users, notes, doneNotes] = await Promise.all([
      prisma.user.count(),
      prisma.note.count(),
      prisma.note.count({ where: { done: true } }),
    ]);
    return { users, notes, doneNotes };
  })
  res.json(stats)
});

adminRouter.get("/users", async (_req, res) => {
  const users = await prisma.user.findMany({
    include: { _count: { select: { notes: true } } },
    orderBy: { id: "asc" },
  });
  res.json(users);
})