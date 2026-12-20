import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

export type Session = { user: string };

export { SESSION_COOKIE_NAME as SESSION_COOKIE } from "./cookie-name";
import { SESSION_COOKIE_NAME as SESSION_COOKIE } from "./cookie-name";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const key = (secret: string) => new TextEncoder().encode(secret);

function secretFromEnv(): string {
  const s = process.env.SESSION_SECRET ?? "";
  if (s.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters");
  return s;
}

export async function signSession(payload: Session, secret: string, expiresInSeconds: number): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({ user: payload.user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt(now)
    .setExpirationTime(now + expiresInSeconds)
    .sign(key(secret));
}

export async function verifySession(token: string | undefined, secret: string): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(secret), { algorithms: ["HS256"] });
    return typeof payload.user === "string" ? { user: payload.user } : null;
  } catch {
    return null;
  }
}

export async function createSession(user: string): Promise<void> {
  const token = await signSession({ user }, secretFromEnv(), MAX_AGE);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function readSession(): Promise<Session | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifySession(token, secretFromEnv());
}

export async function deleteSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
