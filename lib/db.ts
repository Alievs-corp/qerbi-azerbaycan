import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function create() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
}

/** One client per process, reused across dev hot reloads, but not after `prisma generate`: the old client does not know new columns. */
const kept = globalForPrisma.prisma;
export const prisma = kept instanceof PrismaClient ? kept : create();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
