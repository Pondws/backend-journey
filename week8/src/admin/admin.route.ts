import { Router } from "express";
import { prisma } from "../db.ts";

export const adminRouter = Router();

adminRouter.get("/stats", async (_req, res) => {
  const [users, notes, doneNotes] = await Promise.all([
    prisma.user.count(),
    prisma.note.count(),
    prisma.note.count({ where: { done: true } }),
  ]);
  res.json({ users, notes, doneNotes });
});

adminRouter.get("/users", async (_req, res) => {
  const users = await prisma.user.findMany({
    include: { _count: { select: { notes: true } } },
    orderBy: { id: "asc" },
  });
  res.json(users);
})