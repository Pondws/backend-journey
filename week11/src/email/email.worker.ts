import { Worker } from "bullmq";
import { Redis } from "ioredis";
import { config } from "../config.ts";
import { sendEmail, type EmailJob } from "./send-email.ts";

export function startEmailWorker() {
  const connection = new Redis(config.REDIS_URL, { maxRetriesPerRequest: null });
  const worker = new Worker<EmailJob>("email", async (job) => sendEmail(job.data), { connection, concurrency: 5 });
  worker.on("completed", (job) => console.log(`✅ job ${job.id} done`));
  worker.on("failed", (job, err) => console.log(`❌ job ${job?.id} failed: ${err.message}`));
  console.log("👷 email worker started");
  return worker;
}