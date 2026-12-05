import request from "supertest";
import { app } from "../src/app.ts";

export const api = () => request(app);

export async function registerAndLogin(email: string, password = "password123") {
  const res = await api().post("/auth/register").send({ email, password });
  return res.body.token as string;
}

export async function login(email: string, password = "password123") {
  const res = await api().post("/auth/login").send({ email, password });
  return res.body.token as string;
}