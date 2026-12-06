import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

export default function () {
  const env = parseEnv(readFileSync(".env.test", "utf8")) as Record<string, string>;
  // ทำให้ database ของเทสต์มีตารางตรงกับ schema ล่าสุด
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, ...env },
    stdio: "inherit",
  });
}