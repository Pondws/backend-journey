import { describe, test, expect } from "vitest";
import { hashPassword, verifyPassword } from "../../src/auth/password.ts";

describe("password", () => {
  test("verifyPassword คืน true เมื่อรหัสผ่านถูก", async () => {
    const hash = await hashPassword("password123");
    expect(await verifyPassword("password123", hash)).toBe(true);
  });

  test("verifyPassword คืน false เมื่อรหัสผ่านผิด", async () => {
    const hash = await hashPassword("password123");
    expect(await verifyPassword("wrongpass", hash)).toBe(false);
  });

  test("รหัสผ่านเดียวกันได้ hash ต่างกัน (มี salt)", async () => {
    const a = await hashPassword("password123");
    const b = await hashPassword("password123");
    expect(a).not.toBe(b);
  });

  test("hash ไม่มีรหัสผ่านจริงอยู่ข้างใน", async () => {
    const hash = await hashPassword("password123");
    expect(hash).not.toContain("password123");
  });
});