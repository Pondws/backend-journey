import { defineConfig } from "vitest/config";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

const testEnv = parseEnv(readFileSync(".env.test", "utf8")) as Record<string, string>;

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    env: testEnv,                          // ใช้ค่าจาก .env.test ระหว่างเทสต์
    globalSetup: ["tests/global-setup.ts"],
    setupFiles: ["tests/setup.ts"],
    fileParallelism: false,                // ⭐ รันทีละไฟล์ เพราะทุกไฟล์ใช้ database เดียวกัน
    coverage: {
      include: ["src/**"],
      exclude: ["src/generated/**", "src/server.ts"],
    },
  },
});