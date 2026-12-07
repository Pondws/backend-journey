import { prisma } from "../db.ts";
import { HttpError } from "../errors.ts";
import { hashPassword, verifyPassword } from "./password.ts";
import { signToken } from "./jwt.ts";
import { emailQueue } from "../email/email.queue.ts";
import { sendEmail } from "../email/send-email.ts";

export const authService = {
  async register(email: string, password: string) {
    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({ data: { email, passwordHash } });

    await emailQueue.add("welcome", {
      to: user.email,
      subject: "ยินดีต้อนรับสู่ Notes!",
      body: `สวัสดี ${user.email}`,
    });

    return { user, token: await signToken({ userId: user.id, role: user.role }) };
  },

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      omit: { passwordHash: false },
    });
    const ok = user ? await verifyPassword(password, user.passwordHash) : false;
    if (!user || !ok) throw new HttpError(401, "Invalid email or password");

    const { passwordHash: _, ...safeUser } = user;
    return { user: safeUser, token: await signToken({ userId: user.id, role: user.role }) };
  },

  async me(userId: number) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new HttpError(401, "User no longer exists");
    return user;
  },
};