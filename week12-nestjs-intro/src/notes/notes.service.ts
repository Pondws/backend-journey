import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type { CreateNoteDto, UpdateNoteDto } from "./notes.schema";

@Injectable()
export class NotesService {
  constructor(private readonly prisma: PrismaService) { }
  list(done?: boolean) {
    return this.prisma.note.findMany({
      where: done === undefined ? {} : { done },
      orderBy: { id: "asc" }
    })
  }

  async get(id: number) {
    const note = await this.prisma.note.findUnique({
      where: { id }
    })
    if (!note) throw new NotFoundException("Note not found")
    return note
  }

  create(dto: CreateNoteDto) {
    return this.prisma.note.create({ data: { text: dto.text } })
  }

  async update(id: number, dto: UpdateNoteDto) {
    await this.get(id)
    return this.prisma.note.update({
      where: { id },
      data: dto
    })
  }

  async remove(id: number) {
    await this.get(id);
    await this.prisma.note.delete({ where: { id } })
  }
}
