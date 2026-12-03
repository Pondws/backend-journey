import { prisma } from "../db.ts";
import { config } from "../config.ts";
import { HttpError } from "../errors.ts";
import type { UpdateNoteType } from "./notes.schema.ts";
import { isWriteConflict } from "../db-errors.ts";

async function withRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();                    // ⭐ ต้องมี await ไม่งั้น catch จะจับ error ไม่ได้
    } catch (err) {
      if (!isWriteConflict(err) || attempt >= retries) throw err;
      const delay = 20 + Math.random() * 50 * (attempt + 1);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

export const notesService = {
  async list(done?: boolean) {
    return prisma.note.findMany({
      where: done === undefined ? {} : { done },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });
  },

  async getById(id: number) {
    const note = await prisma.note.findUnique({ where: { id } });
    if (!note) throw new HttpError(404, "Note not found");
    return note;
  },

  // Advisory lock
  // const NOTES_CREATE_LOCK = 1001;   // เลขอะไรก็ได้ ขอให้ใช้เลขเดียวกันทุกที่ที่ต้องการล็อกเรื่องเดียวกัน

  // async create(text: string) {
  //   return prisma.$transaction(async (tx) => {
  //     await tx.$executeRaw`SELECT pg_advisory_xact_lock(1001)`;   // 🔐 ขอกุญแจ (ถ้ามีคนถืออยู่จะรอตรงนี้)
  //     const count = await tx.note.count();
  //     if (count >= config.MAX_NOTES) {
  //       throw new HttpError(409, `Notes limit reached (${config.MAX_NOTES})`);
  //     }
  //     return tx.note.create({ data: { text } });
  //   });   // 🔓 จบ transaction (commit หรือ rollback) → คืนกุญแจอัตโนมัติ
  // }

  // async create(text: string) {
  //   return prisma.$transaction(
  //     async (tx) => {
  //       const count = await tx.note.count();
  //       await new Promise((r) => setTimeout(r, 200));
  //       if (count >= config.MAX_NOTES) {
  //         throw new HttpError(409, `Notes limit reached (${config.MAX_NOTES})`);
  //       }
  //       return tx.note.create({ data: { text } });
  //     },
  //     { isolationLevel: "Serializable" },
  //   );
  // },

  // 	Serializable + retry
  async create(text: string) {
    return withRetry(() =>
      prisma.$transaction(
        async (tx) => {
          const count = await tx.note.count();
          if (count >= config.MAX_NOTES) {
            throw new HttpError(409, `Notes limit reached (${config.MAX_NOTES})`);
          }
          return tx.note.create({ data: { text } });
        },
        { isolationLevel: "Serializable" },
      ),
    );
  },

  async update(id: number, data: UpdateNoteType) {
    return prisma.note.update({ where: { id }, data })
  },

  async remove(id: number) {
    return await prisma.note.delete({ where: { id } })
  }
};