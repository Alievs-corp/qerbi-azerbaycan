import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth/cookie-name";

/** Optimistic check only: send visitors without a session cookie to the login page. Real checks run in requireAdmin(). */
export default function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin/giris")) return NextResponse.next();
  if (!req.cookies.get(SESSION_COOKIE_NAME)) return NextResponse.redirect(new URL("/admin/giris/", req.nextUrl));
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
