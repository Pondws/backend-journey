import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type { CreateNoteDto, UpdateNoteDto } from "./notes.schema";

@Injectable()
export class NotesService {
  constructor(private readonly prisma: PrismaService) { }
  list(userId: number, done?: boolean) {
    return this.prisma.note.findMany({
      where: { userId, ...(done === undefined ? {} : { done }) },
      orderBy: { id: "asc" }
    })
  }

  async get(userId: number, id: number) {
    const note = await this.prisma.note.findFirst({
      where: { id, userId }
    })
    if (!note) throw new NotFoundException("Note not found")
    return note
  }

  create(userId: number, dto: CreateNoteDto) {
    return this.prisma.note.create({ data: { text: dto.text, userId } })
  }

  async update(userId: number, id: number, dto: UpdateNoteDto) {
    await this.get(userId, id)
    return this.prisma.note.update({
      where: { id },
      data: dto
    })
  }

  async remove(userId: number, id: number) {
    await this.get(userId, id);
    await this.prisma.note.delete({ where: { id } })
  }
}
