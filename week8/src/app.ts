import express from "express";
import { logger } from "./middlewares/logger.ts";
import { errorHandler } from "./middlewares/error-handler.ts";
import { authRouter } from "./auth/auth.routes.ts";
import { requireAuth } from "./middlewares/require-auth.ts";
import { notesRouter } from "./notes/notes.route.ts";

export const app = express();
app.disable("x-powered-by");
app.use(express.json());
app.use(logger);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);
app.use("/notes", requireAuth, notesRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not Found" });
});
app.use(errorHandler);