import { app } from "./app.ts";
import { config } from "./config.ts";
import { prisma } from "./db.ts";
import { redis } from "./redis.ts";
import { startEmailWorker } from "./email/email.worker.ts";

const server = app.listen(config.PORT, () => console.log(`🚀 http://localhost:${config.PORT}`));
const worker = config.RUN_WORKER ? startEmailWorker() : null;

async function shutdown(signal: string) {
  console.log(`${signal} received, shutting down...`);
  server.close(async () => {
    await worker?.close()
    await prisma.$disconnect();
    redis.disconnect();
    console.log("👋 bye");
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));