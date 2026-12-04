import type { TokenPayload } from "../auth/jwt.ts";

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}
export {};