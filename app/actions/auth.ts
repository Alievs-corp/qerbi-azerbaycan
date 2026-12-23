"use server";

import { redirect } from "next/navigation";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, deleteSession } from "@/lib/auth/session";
import { clearLimit, rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const key = `login:${await clientIp()}`;
  if (!rateLimit(key, 5, 15 * 60_000)) {
    return { error: "Çox cəhd edildi. 15 dəqiqə sonra yenidən yoxlayın." };
  }
  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");
  // Always run the hash check so a wrong username takes as long as a wrong password.
  const passwordOk = await verifyPassword(password, process.env.ADMIN_PASSWORD_HASH ?? "");
  if (!passwordOk || !process.env.ADMIN_USERNAME || username !== process.env.ADMIN_USERNAME) {
    return { error: "İstifadəçi adı və ya şifrə yanlışdır" };
  }
  clearLimit(key);
  await createSession(username);
  redirect("/admin/");
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/admin/giris/");
}
