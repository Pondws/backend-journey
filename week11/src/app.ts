import express from "express";
import helmet from "helmet";
import cors from "cors";

import { config } from "./config.ts";

import { logger } from "./middlewares/logger.ts";
import { errorHandler } from "./middlewares/error-handler.ts";
import { requireAuth } from "./middlewares/require-auth.ts";
import { apiLimiter } from "./middlewares/rate-limit.ts";
import { requireRole } from "./middlewares/require-role.ts";

import { authRouter } from "./auth/auth.routes.ts";
import { adminRouter } from "./admin/admin.route.ts";
import { notesRouter } from "./notes/notes.route.ts";
import { prisma } from "./db.ts";
import { redis } from "./redis.ts";

export const app = express();
app.set("trust proxy", config.TRUST_PROXY);
app.use(cors({ origin: config.CORS_ORIGINS }));
app.disable("x-powered-by");
app.use(helmet());
app.use(express.json());
app.use(apiLimiter);
app.use(logger);

app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    await redis.ping()
    res.json({ status: "ok" });
  } catch (error) {
    res.status(503).json({ status: "unavailable"})
  }
});

app.use("/auth", authRouter);
app.use("/admin", requireAuth, requireRole("admin"), adminRouter);
app.use("/notes", requireAuth, notesRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not Found" });
});
app.use(errorHandler);