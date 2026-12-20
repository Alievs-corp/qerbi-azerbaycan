"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-8 grid gap-5">
      <label className="grid gap-2">
        <span className="text-sm text-paper/80">İstifadəçi adı</span>
        <input name="username" autoComplete="username" required className="border-b border-paper/40 bg-transparent py-2 text-lg outline-none focus:border-chamomile" />
      </label>
      <label className="grid gap-2">
        <span className="text-sm text-paper/80">Şifrə</span>
        <input name="password" type="password" autoComplete="current-password" required className="border-b border-paper/40 bg-transparent py-2 text-lg outline-none focus:border-chamomile" />
      </label>
      {state.error && <p role="alert" className="text-chamomile">{state.error}</p>}
      <button disabled={pending} className="ticket mt-2 bg-chamomile px-6 py-3 font-semibold text-pine disabled:opacity-60">
        {pending ? "Yoxlanılır…" : "Daxil ol"}
      </button>
    </form>
  );
}
