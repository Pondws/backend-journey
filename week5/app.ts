import express, { type Request, type Response, type NextFunction } from "express";
import { loadNotes, saveNotes, type Note } from "./notes.ts";

const PORT = Number(process.env.PORT ?? 3000);
const MAX_NOTES = Number(process.env.MAX_NOTES ?? 10);

const app = express();
app.disable("x-powered-by");
app.use(express.json());

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/notes", async (req, res) => {
  const { done } = req.query
  if (done !== undefined && done !== "true" && done !== "false") {
    return res.status(400).json({ error: "done must be 'true' or 'false'" });
  }
  const notes = await loadNotes();
  if (done === undefined) return res.json(notes);
  const wantDone = done === "true";
  res.json(notes.filter((n) => n.done === wantDone));
});

app.post("/notes", async (req, res) => {
  const body = req.body

  const text = (body as { text?: unknown })?.text;
  if (typeof text !== "string" || text.trim() === "") {
    return res.status(400).json({ error: "text is required" });
  }

  const notes = await loadNotes();
  if (notes.length >= MAX_NOTES) {
    return res.status(409).json({ error: `Notes limit reached (${MAX_NOTES})` });
  }
  const newNote: Note = {
    id: Math.max(0, ...notes.map((n) => n.id)) + 1,
    text: text.trim(),
    done: false,
    createdAt: new Date().toISOString(),
  };

  notes.push(newNote)
  await saveNotes(notes)
  res.status(201).json(newNote)
});

app.get("/notes/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Invalid id" });

  const notes = await loadNotes();
  const note = notes.find(n => n.id === id)
  if (!note) return res.status(404).json({ error: "Note not found" });

  res.json(note);
});

app.patch("/notes/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Invalid id" });

  const body = req.body ?? {}
  const notes = await loadNotes();

  if (body.text !== undefined && (typeof body.text !== "string" || body.text.trim() === "")) {
    return res.status(400).json({ error: "text must be a non-empty string" });
  }
  if (body.done !== undefined && typeof body.done !== "boolean") {
    return res.status(400).json({ error: "done must be a boolean" });
  }

  const note = notes.find((n) => n.id === id)
  if (!note) return res.status(404).json({ error: "Note not found" });

  if (typeof body.text === "string") note.text = body.text.trim();
  if (typeof body.done === "boolean") note.done = body.done;

  await saveNotes(notes)
  res.status(200).json(note)
});

app.delete("/notes/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(400).json({ error: "Invalid id" });

  const notes = await loadNotes();
  if (!notes.some((n) => n.id === id)) {
    return res.status(404).json({ error: "Note not found" });
  }

  await saveNotes(notes.filter((n) => n.id !== id));
  res.status(204).end();
});

app.use((_req, res) => {
  res.status(404).json({ error: "Not Found" });
});

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && "status" in err && err.status === 400) {
    return res.status(400).json({ error: "Invalid JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
});

app.listen(PORT, () => console.log(`🚀 http://localhost:${PORT}`));