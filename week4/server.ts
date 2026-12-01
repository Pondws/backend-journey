import http from "node:http";
import { loadNotes, saveNotes, type Note } from "./notes.ts";

const PORT = Number(process.env.PORT ?? 3000);
const MAX_NOTES = Number(process.env.MAX_NOTES ?? 10)

function sendJson(res: http.ServerResponse, status: number, data: unknown) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

async function readBody(req: http.IncomingMessage): Promise<string> {
  let body = "";
  for await (const chunk of req) body += chunk;
  return body;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
  const idMatch = url.pathname.match(/^\/notes\/(\d+)$/);   // จับ /notes/123
  console.log("test", req.method, url.pathname, idMatch);

  // console.log("req", req)

  try {
    // GET /health
    if (req.method === "GET" && url.pathname === "/health") {
      return sendJson(res, 200, { status: "ok" });
    }

    // GET /notes
    if (req.method === "GET" && url.pathname === "/notes") {
      const notes = await loadNotes();
      return sendJson(res, 200, notes);
    }

    if (req.method === "POST" && url.pathname === "/notes") {
      let body: unknown;
      try {
        body = JSON.parse(await readBody(req));
      } catch {
        return sendJson(res, 400, { error: "Invalid JSON" });
      }

      const text = (body as { text?: unknown })?.text;
      if (typeof text !== "string" || text.trim() === "") {
        return sendJson(res, 400, { error: "text is required" });
      }

      const notes = await loadNotes();
      if (notes.length >= MAX_NOTES) {
        return sendJson(res, 409, { error: `Notes limit reached (${MAX_NOTES})` });
      }

      const newNote: Note = {
        id: Math.max(0, ...notes.map((n) => n.id)) + 1,
        text: text.trim(),
        done: false,
        createdAt: new Date().toISOString(),
      };

      notes.push(newNote);
      await saveNotes(notes);
      return sendJson(res, 201, newNote);
    }
    if (idMatch) {
      const id = Number(idMatch[1])
      const notes = await loadNotes();
      const note = notes.find((n) => n.id === id);
      if (!note) return sendJson(res, 404, { error: "Note not found" });
      // TODO: GET /notes/:id
      if (req.method === "GET") {
        return sendJson(res, 200, note)
      }
      // TODO: PATCH /notes/:id
      if (req.method === "PATCH") {
        let body: { text?: unknown; done?: unknown };

        try {
          body = JSON.parse(await readBody(req));
        } catch {
          return sendJson(res, 400, { error: "Invalid JSON" });
        }

        if (body.text !== undefined && (typeof body.text !== "string" || body.text.trim() === "")) {
          return sendJson(res, 400, { error: "text must be a non-empty string" });
        }
        if (body.done !== undefined && typeof body.done !== "boolean") {
          return sendJson(res, 400, { error: "done must be a boolean" });
        }

        // แก้เฉพาะที่อนุญาต
        if (typeof body.text === "string") note.text = body.text.trim();
        if (typeof body.done === "boolean") note.done = body.done;

        await saveNotes(notes)
        return sendJson(res, 200, note)
      }
      // TODO: DELETE /notes/:id
      if (req.method === "DELETE") {
        const remaining = notes.filter((n) => n.id !== id);
        await saveNotes(remaining);
        res.writeHead(204);
        return res.end();
      }
    }
    return sendJson(res, 404, { error: "Not Found" });
  } catch (err) {
    console.error(err);
    return sendJson(res, 500, { error: "Internal Server Error" });
  }
});

server.listen(PORT, () => console.log(`🚀 http://localhost:${PORT}`));