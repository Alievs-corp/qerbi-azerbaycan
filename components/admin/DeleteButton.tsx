"use client";

import { useActionState } from "react";

type Result = { errors?: Record<string, string> } | void;

/** Asks confirm() before submitting `action`; shows a refusal message if the action returns one. */
export function DeleteButton({ action, label = "Sil", confirmText }: { action: () => Promise<Result>; label?: string; confirmText: string }) {
  const [state, formAction, pending] = useActionState<Result, FormData>(() => action(), undefined);
  return (
    <form action={formAction} onSubmit={(e) => { if (!confirm(confirmText)) e.preventDefault(); }} className="grid justify-items-end gap-2">
      <button disabled={pending} className="border border-red-800 px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-800 hover:text-white disabled:opacity-60">{label}</button>
      {state?.errors?.form && <p role="alert" className="max-w-xs text-right text-sm text-red-800">{state.errors.form}</p>}
    </form>
  );
}
