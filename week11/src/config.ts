import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  MAX_NOTES: z.coerce.number().int().positive().default(10),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  CORS_ORIGINS: z.string().default("").transform((s) => s.split(",").map((o) => o.trim()).filter(Boolean)),
  REDIS_URL: z.string().min(1),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  RUN_WORKER: z.enum(["true", "false"]).default("false").transform((v) => v === "true"),
});

export const config = envSchema.parse(process.env);