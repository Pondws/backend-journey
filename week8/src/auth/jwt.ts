import { SignJWT, jwtVerify } from "jose";
import { config } from "../config.ts";

const secret = new TextEncoder().encode(config.JWT_SECRET);

export type TokenPayload = { userId: number; role: "user" | "admin" };

export async function signToken({ userId, role }: TokenPayload): Promise<string> {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret);
}

export async function verifyToken(token: string): Promise<TokenPayload> {
  const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
  return { userId: Number(payload.sub), role: payload.role as TokenPayload["role"] };
}