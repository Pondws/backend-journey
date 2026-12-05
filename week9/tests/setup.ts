import { beforeEach, afterAll } from "vitest";
import { prisma } from "../src/db.ts";
import { loginStore, apiStore } from "../src/middlewares/rate-limit.ts";

beforeEach(async () => {
  // ⭐ ล้างข้อมูลทุกตาราง และรีเซ็ต id ให้เริ่มจาก 1
  await prisma.$executeRaw`TRUNCATE notes, users RESTART IDENTITY CASCADE`;
  await loginStore.resetAll();
  await apiStore.resetAll();
});

afterAll(async () => {
  await prisma.$disconnect();
});