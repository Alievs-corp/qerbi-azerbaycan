import "server-only";
import { headers } from "next/headers";

/** The visitor's address as reported by the hosting proxy (first x-forwarded-for entry). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "local";
}
