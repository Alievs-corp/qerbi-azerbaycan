"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-8 grid gap-5">
      <label className="grid gap-2">
        <span className="text-sm text-cream/80">İstifadəçi adı</span>
        <input name="username" autoComplete="username" required className="border-b border-cream/40 bg-transparent py-2 text-lg outline-none focus:border-gold" />
      </label>
      <label className="grid gap-2">
        <span className="text-sm text-cream/80">Şifrə</span>
        <input name="password" type="password" autoComplete="current-password" required className="border-b border-cream/40 bg-transparent py-2 text-lg outline-none focus:border-gold" />
      </label>
      {state.error && <p role="alert" className="text-gold">{state.error}</p>}
      <button disabled={pending} className="btn-line mt-2 disabled:opacity-60">
        {pending ? "Yoxlanılır…" : "Daxil ol"}
      </button>
    </form>
  );
}
