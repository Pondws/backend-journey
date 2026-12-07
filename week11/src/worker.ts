import { Worker } from "bullmq";
import { Redis } from "ioredis";
import { config } from "./config.ts";
import { sendEmail, type EmailJob } from "./email/send-email.ts";

const connection = new Redis(config.REDIS_URL, { maxRetriesPerRequest: null });

const worker = new Worker<EmailJob>(
  "email",
  async (job) => {
    console.log(`⏳ job ${job.id} (${job.name}) attempt ${job.attemptsMade + 1}`);
    console.log("job.data", job.data)
    await sendEmail(job.data);
  },
  { connection, concurrency: 5 },   // ทำพร้อมกันได้ 5 งาน
);

worker.on("completed", (job) => console.log(`✅ job ${job.id} done`));
worker.on("failed", (job, err) => console.log(`❌ job ${job?.id} failed: ${err.message}`));

// ปิดอย่างนุ่มนวล: ทำงานที่ค้างอยู่ให้เสร็จก่อนค่อยปิด

const stop = async () => {
  await worker.close();
  process.exit(0);
}

process.on("SIGINT", stop)
process.on("SIGTERM", stop)

console.log("👷 worker started");