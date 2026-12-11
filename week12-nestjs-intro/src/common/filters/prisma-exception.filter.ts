import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from "@nestjs/common";
import type { Response } from "express";
import { Prisma } from "../../generated/prisma/client";

const KNOWN: Record<string, { status: number; error: string; message: string }> = {
  P2002: { status: HttpStatus.CONFLICT, error: "Conflict", message: "Already exists" },
  P2025: { status: HttpStatus.NOT_FOUND, error: "Not Found", message: "Not found" }
}

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);

  catch(err: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>()
    const known = KNOWN[err.code]

    if (!known) {
      this.logger.error(err)
      return res.status(500).json({ status: 500, message: "Internal server error" })
    }
    res.status(known.status).json({ statusCode: known.status, message: known.message })
  }
}