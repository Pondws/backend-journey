import { Queue } from "bullmq";
import { redis } from "../redis.ts";
import type { EmailJob } from "./send-email.ts";

export const emailQueue = new Queue<EmailJob>("email", {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,                                      // ลองได้สูงสุด 3 ครั้ง
    backoff: { type: "exponential", delay: 1000 },    // รอ 1s → 2s → 4s ก่อนลองใหม่
    removeOnComplete: 100,                            // เก็บประวัติงานที่สำเร็จไว้แค่ 100 งานล่าสุด
    removeOnFail: 500,
  },
});