import { prisma } from "../db.ts";
import { config } from "../config.ts";
import { HttpError } from "../errors.ts";
import type { UpdateNoteType } from "./notes.schema.ts";
import { cached, invalidate } from "../cache.ts";
import { emailQueue } from "../email/email.queue.ts";

const NOTES_CREATE_LOCK = 1001

const listKeys = (userId: number) => [
  `notes:${userId}:all`,
  `notes:${userId}:done`,
  `notes:${userId}:notdone`,
]

export const notesService = {
  async list(userId: number, done?: boolean) {
    const variant = done === undefined ? "all" : done ? "done" : "notdone";
    return cached(`notes:${userId}:${variant}`, 60, () =>
      prisma.note.findMany({
        where: { userId, ...(done === undefined ? {} : { done }) },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      })
    )
  },

  async getById(userId: number, id: number) {
    const note = await prisma.note.findUnique({ where: { id, userId } });
    if (!note) throw new HttpError(404, "Note not found");
    return note;
  },

  async create(userId: number, text: string) {
    const note = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(${NOTES_CREATE_LOCK}, ${userId})`;
      const count = await tx.note.count({ where: { userId } });
      if (count >= config.MAX_NOTES) {
        throw new HttpError(409, `Notes limit reached (${config.MAX_NOTES})`);
      }
      return tx.note.create({ data: { text, userId } });
    })
    await invalidate(...listKeys(userId))
    return note
  },

  async update(userId: number, id: number, data: UpdateNoteType) {
    const note = await prisma.note.update({ where: { id, userId }, data })
    await invalidate(...listKeys(userId))
    return note
  },

  async remove(userId: number, id: number) {
    const note = await prisma.note.delete({ where: { id, userId } })
    await emailQueue.remove(`reminder-${id}`);
    await invalidate(...listKeys(userId))
    return note
  },

  async remind(userId: number, id: number, delaySeconds: number) {
    const note = await this.getById(userId, id);           // เช็กว่าเป็นโน้ตของ user นี้จริง (กัน IDOR)
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

    const jobId = `reminder-${note.id}`;
    await emailQueue.remove(jobId);                         // ถ้าตั้งไว้แล้ว ลบอันเก่าก่อน (ตั้งใหม่ทับ)
    await emailQueue.add(
      "note-reminder",
      { to: user.email, subject: "⏰ อย่าลืม!", body: note.text },
      { delay: delaySeconds * 1000, jobId },
    );
    return { message: `จะเตือนในอีก ${delaySeconds} วินาที` };
  },
};

