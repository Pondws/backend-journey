import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  MAX_NOTES: z.coerce.number().int().positive().default(10),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32),
});

export const config = envSchema.parse(process.env);