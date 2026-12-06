import { beforeEach, afterAll } from "vitest";
import { prisma } from "../src/db.ts";
import { redis } from "../src/redis.ts"

beforeEach(async () => {
  await prisma.$executeRaw`TRUNCATE notes, users RESTART IDENTITY CASCADE`;
  await redis.flushdb();
});

afterAll(async () => {
  await prisma.$disconnect();
  redis.disconnect();
});