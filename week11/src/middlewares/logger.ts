import {
  type Request,
  type Response,
  type NextFunction
} from "express"

export function logger(req: Request, res: Response, next: NextFunction) {
  if (req.path === "/health") return next()
  const start = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
}