"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/actions/auth";

// Chrome paints saved logins pale blue and ignores background-color there; an inset shadow keeps the field dark.
const inputClass =
  "w-full rounded-md border border-bone/40 bg-smoke px-4 py-3 text-lg text-bone caret-bone outline-none focus:border-amber autofill:shadow-[inset_0_0_0_100px_var(--color-smoke)] autofill:[-webkit-text-fill-color:var(--color-bone)]";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-8 grid gap-5">
      <label className="grid gap-2">
        <span className="text-sm text-bone/80">İstifadəçi adı</span>
        <input name="username" autoComplete="username" required className={inputClass} />
      </label>
      <label className="grid gap-2">
        <span className="text-sm text-bone/80">Şifrə</span>
        <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </label>
      {state.error && <p role="alert" className="text-amber">{state.error}</p>}
      <button disabled={pending} className="btn-line mt-2 justify-center disabled:opacity-60">
        {pending ? "Yoxlanılır…" : "Daxil ol"}
      </button>
    </form>
  );
}
