import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { NotesService } from "./notes.service";
import {
  createNoteSchema, updateNoteSchema, idSchema, doneQuerySchema,
  type CreateNoteDto, type UpdateNoteDto,
} from "./notes.schema";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { AuthUser } from "../common/auth.types";

@Controller("notes")
@UseGuards(JwtAuthGuard)
export class NotesController {
  constructor(private readonly notesService: NotesService) { }

  @Get()
  list(@CurrentUser() user: AuthUser, @Query("done", { schema: doneQuerySchema }) done?: boolean) {
    return this.notesService.list(user.id, done);
  }

  @Get(":id")
  get(@CurrentUser() user: AuthUser, @Param("id", { schema: idSchema }) id: number) {
    return this.notesService.get(user.id, id);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body({ schema: createNoteSchema }) body: CreateNoteDto) {
    return this.notesService.create(user.id, body);
  }

  @Patch(":id")
  update(
    @CurrentUser() user: AuthUser, 
    @Param("id", { schema: idSchema }) id: number,
    @Body({ schema: updateNoteSchema }) body: UpdateNoteDto,
  ) {
    return this.notesService.update(user.id, id, body);
  }

  @Delete(":id")
  @HttpCode(204)
  remove(@CurrentUser() user: AuthUser, @Param("id", { schema: idSchema }) id: number) {
    return this.notesService.remove(user.id, id);
  }
}