import { redis } from "./redis.ts";

export async function cached<T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> {
  try {
    const hit = await redis.get(key);
    if (hit) return JSON.parse(hit) as T;
  } catch (err) {
    console.error("cache read failed", err);
  }

  const value = await load();

  try {
    await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch (err) {
    console.error("cache write failed", err);
  }
  return value;
}

export async function invalidate(...keys: string[]) {
  try {
    if (keys.length) await redis.del(...keys);
  } catch (err) {
    console.error("cache invalidate failed", err);
  }
}