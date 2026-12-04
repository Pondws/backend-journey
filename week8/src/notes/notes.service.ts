import { prisma } from "../db.ts";
import { config } from "../config.ts";
import { HttpError } from "../errors.ts";
import type { UpdateNoteType } from "./notes.schema.ts";

const NOTES_CREATE_LOCK = 1001

export const notesService = {
  async list(userId: number, done?: boolean) {
    return prisma.note.findMany({
      where: { userId, ...(done === undefined ? {} : { done }) },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
  },

  async getById(userId: number, id: number) {
    const note = await prisma.note.findUnique({ where: { id, userId } });
    if (!note) throw new HttpError(404, "Note not found");
    return note;
  },

  async create(userId: number, text: string) {
    return prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(${NOTES_CREATE_LOCK}, ${userId})`;
      const count = await tx.note.count({ where: { userId } });
      if (count >= config.MAX_NOTES) {
        throw new HttpError(409, `Notes limit reached (${config.MAX_NOTES})`);
      }
      return tx.note.create({ data: { text, userId } });
    })
  },

  async update(userId: number, id: number, data: UpdateNoteType) {
    return prisma.note.update({ where: { id, userId }, data })
  },

  async remove(userId: number, id: number) {
    return await prisma.note.delete({ where: { id, userId } })
  }
};