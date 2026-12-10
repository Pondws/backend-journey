import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from "@nestjs/common";
import { NotesService } from "./notes.service";
import {
  createNoteSchema, updateNoteSchema, idSchema, doneQuerySchema,
  type CreateNoteDto, type UpdateNoteDto,
} from "./notes.schema";

@Controller("notes")
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
  list(@Query("done", { schema: doneQuerySchema }) done?: boolean) {
    return this.notesService.list(done);
  }

  @Get(":id")
  get(@Param("id", { schema: idSchema }) id: number) {
    return this.notesService.get(id);
  }

  @Post()
  create(@Body({ schema: createNoteSchema }) body: CreateNoteDto) {
    return this.notesService.create(body);
  }

  @Patch(":id")
  update(
    @Param("id", { schema: idSchema }) id: number,
    @Body({ schema: updateNoteSchema }) body: UpdateNoteDto,
  ) {
    return this.notesService.update(id, body);
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@Param("id", { schema: idSchema }) id: number) {
    return this.notesService.remove(id);
  }
}