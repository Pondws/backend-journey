import { startEmailWorker } from "./email/email.worker.ts";

const worker = startEmailWorker()
const stop = async () => {
  await worker.close();
  process.exit(0);
}
process.on("SIGINT", stop)
process.on("SIGTERM", stop)
