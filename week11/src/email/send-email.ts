export type EmailJob = {
  to: string;
  subject: string;
  body: string;
};

export async function sendEmail({ to, subject }: EmailJob) {
  await new Promise((r) => setTimeout(r, 2000));
  if (Math.random() < 0.3) throw new Error("SMTP timeout");
  console.log(`📧 sent "${subject}" → ${to}`);
}