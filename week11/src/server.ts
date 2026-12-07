import { app } from "./app.ts";
import { config } from "./config.ts";
import { prisma } from "./db.ts";
import { redis } from "./redis.ts";

const server = app.listen(config.PORT, () => console.log(`🚀 http://localhost:${config.PORT}`));

async function shutdown(signal: string) {
  console.log(`${signal} received, shutting down...`);
  server.close(async () => {           // หยุดรับ request ใหม่ แต่รอ request ที่ค้างอยู่ให้เสร็จก่อน
    await prisma.$disconnect();
    redis.disconnect();
    console.log("👋 bye");
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));