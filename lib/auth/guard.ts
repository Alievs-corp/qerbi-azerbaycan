import "server-only";
import { redirect } from "next/navigation";
import { readSession, type Session } from "./session";

/** Every admin page and server action calls this itself; proxy.ts is only an optimistic redirect. */
export async function requireAdmin(): Promise<Session> {
  const session = await readSession();
  if (!session || session.user !== process.env.ADMIN_USERNAME) redirect("/admin/giris/");
  return session;
}
