import { cookies, headers } from "next/headers";
import { readSession } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { addVisitor, bakuDay, isCrawler } from "@/lib/visits";

const COOKIE = "son_ziyaret";
const HOUR = 60 * 60 * 1000;

/**
 * Counts a browser once a day. The cookie holds only the date of the last counted visit. The admin and crawlers are left
 * out. The limit per address is loose, because a mobile network puts many phones behind one.
 */
export async function POST() {
  const jar = await cookies();
  const day = bakuDay();
  if (
    jar.get(COOKIE)?.value !== day && !isCrawler((await headers()).get("user-agent")) && !(await readSession()) &&
    rateLimit(`visit:${await clientIp()}`, 300, HOUR)
  ) {
    await addVisitor(day);
    jar.set(COOKIE, day, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 });
  }
  return new Response(null, { status: 204 });
}
