import { Router } from "express";
import { notesService } from "./notes.service.ts";
import { createNoteSchema, idParamSchema, listQuerySchema, remindSchema, updateNoteSchema } from "./notes.schema.ts";

export const notesRouter = Router();

notesRouter.get("/", async (req, res) => {
  const { done } = listQuerySchema.parse(req.query);
  res.json(await notesService.list(req.user!.userId, done === undefined ? undefined : done === "true"));
});

notesRouter.post("/", async (req, res) => {
  const { text } = createNoteSchema.parse(req.body);
  res.status(201).json(await notesService.create(req.user!.userId, text));
});

notesRouter.get("/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  res.json(await notesService.getById(req.user!.userId, id));
});

notesRouter.patch("/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const data = updateNoteSchema.parse(req.body)
  res.json(await notesService.update(req.user!.userId, id, data));
});

notesRouter.delete("/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await notesService.remove(req.user!.userId, id);
  res.status(204).end()
});

notesRouter.post("/:id/remind", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const { delaySeconds } = remindSchema.parse(req.body);
  res.status(202).json(await notesService.remind(req.user!.userId, id, delaySeconds));
});