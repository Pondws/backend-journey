import { describe, test, expect, beforeEach } from "vitest";
import { api, login, registerAndLogin } from "../helpers.ts";
import { prisma } from "../../src/db.ts";

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

describe("admin", () => {
  let admin: string;
  let user: string;

  beforeEach(async () => {
    await registerAndLogin("admin@example.com");
    await prisma.user.update({ where: { email: "admin@example.com" }, data: { role: "admin" } });
    admin = await login("admin@example.com");
    user = await registerAndLogin("user@example.com");
  });

  test("user ธรรมดาเรียก /admin/stats ได้ 403", async () => {
    const res = await api().get("/admin/stats").set(auth(user))

    expect(res.status).toBe(403);
  });

  test("admin เรียก /admin/stats", async () => {
    const res = await api().get("/admin/stats").set(auth(admin))

    expect(res.status).toBe(200);
    expect(res.body.users).toBe(2)
  });

  test("/admin/users คืน array ที่มี 2 คน และไม่มีใครมี passwordHash", async () => {
    const res = await api().get("/admin/users").set(auth(admin))

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body).toHaveLength(2)
    for (const u of res.body) {
      expect(u).not.toHaveProperty("passwordHash")
    }
  });
});