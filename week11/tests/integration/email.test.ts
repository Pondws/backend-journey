import { test, expect } from "vitest";
import { emailQueue } from "../../src/email/email.queue.ts";
import { api } from "../helpers.ts";

test("สมัครแล้วมีงานส่งอีเมลต้อนรับเข้าคิว", async () => {
  await api().post("/auth/register").send({ email: "pond@example.com", password: "password123" });

  const jobs = await emailQueue.getJobs(["waiting", "delayed"]);
  expect(jobs).toHaveLength(1);
  expect(jobs[0].data.to).toBe("pond@example.com");
});