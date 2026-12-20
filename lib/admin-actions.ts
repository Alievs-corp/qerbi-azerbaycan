import "server-only";
import { Prisma } from "./generated/prisma/client";
import { azSlug, uniqueSlug } from "./slug";

export const isUniqueViolation = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

/** First free slug for `name` given the slugs already used that start with its base. */
export async function freeSlug(name: string, fallback: string, takenStartingWith: (base: string) => Promise<string[]>) {
  const base = azSlug(name) || fallback;
  return uniqueSlug(base, new Set(await takenStartingWith(base)));
}
