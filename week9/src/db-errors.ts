import { Prisma } from "./generated/prisma/client.ts";

type DriverErrorInfo = { kind?: string; originalCode?: string };

// ตรวจว่าเป็น error จากการชนกันของ transaction หรือเปล่า (ไม่ว่า Prisma จะห่อมาแบบไหน)
export function isWriteConflict(err: unknown): boolean {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2034") return true;

  const e = err as { cause?: DriverErrorInfo } & DriverErrorInfo;
  const info = e?.cause ?? e;
  return info?.kind === "TransactionWriteConflict" || info?.originalCode === "40001";
}