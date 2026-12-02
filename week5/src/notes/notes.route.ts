import { Router } from "express";
import { HttpError } from "../errors.ts";
import { config } from "../config.ts";
import { loadNotes, saveNotes, type Note } from "./notes.store.ts";
import { createNoteSchema, idParamSchema, listQuerySchema, updateNoteSchema } from "./notes.schema.ts";

export const notesRouter = Router();

notesRouter.get("/", async (req, res) => {
  const { done } = listQuerySchema.parse(req.query);
  const notes = await loadNotes();
  if (done === undefined) return res.json(notes);
  res.json(notes.filter((n) => n.done === (done === "true")));
});

notesRouter.post("/", async (req, res) => {
  const { text } = createNoteSchema.parse(req.body);

  const notes = await loadNotes();
  if (notes.length >= config.MAX_NOTES) {
    throw new HttpError(409, `Notes limit reached (${config.MAX_NOTES})`);
  }

  const newNote: Note = {
    id: Math.max(0, ...notes.map((n) => n.id)) + 1,
    text,
    done: false,
    createdAt: new Date().toISOString(),
  };
  notes.push(newNote);
  await saveNotes(notes);
  res.status(201).json(newNote);
});

notesRouter.get("/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const notes = await loadNotes();
  const note = notes.find(n => n.id === id)
  if (!note) throw new HttpError(404, "Note not found");

  res.json(note);
})

notesRouter.patch("/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const body = updateNoteSchema.parse(req.body)
  
  const notes = await loadNotes();
  const note = notes.find((n) => n.id === id)
  if (!note) throw new HttpError(404, "Note not found");

  Object.assign(note, body)
  await saveNotes(notes)
  res.json(note)
});

notesRouter.delete("/:id", async (req, res) => {
  const { id } = idParamSchema.parse(req.params);

  const notes = await loadNotes();
  if (!notes.some((n) => n.id === id)) {
    throw new HttpError(404, "Note not found");
  }

  await saveNotes(notes.filter((n) => n.id !== id));
  res.status(204).end();
});