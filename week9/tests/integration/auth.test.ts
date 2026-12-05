import { describe, test, expect } from "vitest";
import { api, registerAndLogin } from "../helpers.ts";

describe("POST /auth/register", () => {
  test("สมัครสำเร็จ ได้ 201 พร้อม token และไม่มี passwordHash", async () => {
    const res = await api().post("/auth/register").send({ email: "pond@example.com", password: "password123" });

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe("pond@example.com");
    expect(res.body.user).not.toHaveProperty("passwordHash");
  });

  test("อีเมลซ้ำ (ไม่สนตัวพิมพ์) ได้ 409", async () => {
    await registerAndLogin("pond@example.com");
    const res = await api().post("/auth/register").send({ email: "POND@Example.com", password: "password123" });
    expect(res.status).toBe(409);
  });
});

describe("POST /auth/login", () => {
  test("รหัสผิดกับไม่มีอีเมลนี้ ได้ข้อความเหมือนกัน", async () => {
    await registerAndLogin("pond@example.com");

    const wrongPass = await api().post("/auth/login").send({ email: "pond@example.com", password: "wrongpass" });
    const noUser = await api().post("/auth/login").send({ email: "nobody@example.com", password: "password123" });

    expect(wrongPass.status).toBe(401);
    expect(noUser.status).toBe(401);
    expect(wrongPass.body).toEqual(noUser.body);
  });
});

describe("GET /auth/me", () => {
  test("ไม่มี token ได้ 401", async () => {
    const res = await api().get("/auth/me");
    expect(res.status).toBe(401);
  });

  test("มี token ได้ข้อมูลตัวเอง", async () => {
    const token = await registerAndLogin("pond@example.com");
    const res = await api().get("/auth/me").set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe("pond@example.com");
  });
});

test("token ปลอม ได้ 401", async () => {
  const token = await registerAndLogin("pond@example.com");
  const res = await api().get("/auth/me").set("Authorization", `Bearer ${token}x`);
  expect(res.status).toBe(401);
});

test("JSON พัง ได้ 400", async () => {
  const res = await api().post("/auth/login").set("Content-Type", "application/json").send("not json");
  expect(res.status).toBe(400);
  expect(res.body.error).toBe("Invalid JSON");
});

test("route ที่ไม่มีอยู่ ได้ 404", async () => {
  const res = await api().get("/hello");
  expect(res.status).toBe(404);
});