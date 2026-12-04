import { Router } from "express";
import { authService } from "./auth.service.ts";
import { loginSchema, registerSchema } from "./auth.schema.ts";
import { requireAuth } from "../middlewares/require-auth.ts";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const { email, password } = registerSchema.parse(req.body);
  res.status(201).json(await authService.register(email, password));
});

authRouter.post("/login", async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  res.json(await authService.login(email, password));
});

authRouter.get("/me", requireAuth, async (req, res) => {
  res.json(await authService.me(req.user!.userId));
});