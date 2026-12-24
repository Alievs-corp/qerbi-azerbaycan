"use client";

import { useActionState, useState } from "react";
import { login, type LoginState } from "@/app/actions/auth";

// Chrome paints saved logins pale blue and ignores background-color there; an inset shadow keeps the field dark.
const inputClass =
  "w-full rounded-md border border-bone/40 bg-smoke px-4 py-3 text-lg text-bone caret-bone outline-none focus:border-amber autofill:shadow-[inset_0_0_0_100px_var(--color-smoke)] autofill:[-webkit-text-fill-color:var(--color-bone)]";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const [shown, setShown] = useState(false);
  return (
    <form action={action} className="mt-8 grid gap-5">
      <label className="grid gap-2">
        <span className="text-sm text-bone/80">İstifadəçi adı</span>
        <input name="username" autoComplete="username" required className={inputClass} />
      </label>
      <div className="grid gap-2">
        <label htmlFor="password" className="text-sm text-bone/80">Şifrə</label>
        <div className="relative">
          <input id="password" name="password" type={shown ? "text" : "password"} autoComplete="current-password" autoCapitalize="none" spellCheck={false} required className={`${inputClass} pr-14`} />
          <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Şifrəni gizlət" : "Şifrəni göstər"} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-bone/70 hover:text-amber">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {shown && <path d="M4 4l16 16" />}
            </svg>
          </button>
        </div>
      </div>
      {state.error && <p role="alert" className="text-amber">{state.error}</p>}
      <button disabled={pending} className="btn-line mt-2 justify-center disabled:opacity-60">
        {pending ? "Yoxlanılır…" : "Daxil ol"}
      </button>
    </form>
  );
}
