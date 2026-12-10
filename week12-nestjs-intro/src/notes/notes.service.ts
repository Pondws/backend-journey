import { Injectable, NotFoundException } from "@nestjs/common";
import type { CreateNoteDto, UpdateNoteDto } from "./notes.schema";

export type Note = { id: number; text: string; done: boolean; createdAt: string };

@Injectable()
export class NotesService {
  private notes: Note[] = [];
  private nextId = 1;

  list(done?: boolean) {
    return done === undefined ? this.notes : this.notes.filter((n) => n.done === done);
  }

  get(id: number) {
    const note = this.notes.find((n) => n.id === id);
    if (!note) throw new NotFoundException("Note not found");
    return note;
  }

  create(dto: CreateNoteDto) {
    const note: Note = { id: this.nextId++, text: dto.text, done: false, createdAt: new Date().toISOString() };
    this.notes.push(note);
    return note;
  }

  update(id: number, dto: UpdateNoteDto) {
    const note = this.get(id);
    Object.assign(note, dto);
    return note;
  }

  remove(id: number) {
    this.get(id);
    this.notes = this.notes.filter((n) => n.id !== id);
  }
}