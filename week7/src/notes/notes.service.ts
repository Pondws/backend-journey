import { prisma } from "../db.ts";
import { config } from "../config.ts";
import { HttpError } from "../errors.ts";
import type { UpdateNoteType } from "./notes.schema.ts";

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

  async create(text: string) {
    const count = await prisma.note.count();
      await new Promise((r) => setTimeout(r, 200));   // 🧪 ทดลองชั่วคราว: จำลอง server ที่ช้า

    if (count >= config.MAX_NOTES) {
      throw new HttpError(409, `Notes limit reached (${config.MAX_NOTES})`);
    }
    return prisma.note.create({ data: { text } });
  },

  async update(id: number, data: UpdateNoteType) {
    return prisma.note.update({ where: { id }, data })
  },

  async remove(id: number) {
    return await prisma.note.delete({ where: { id } })
  }
};