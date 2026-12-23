import type { ReactNode } from "react";

export const inputClass =
  "w-full border border-ink/25 bg-white px-3 py-2 text-base text-ink outline-none focus:border-teal focus:ring-2 focus:ring-teal/20 aria-[invalid=true]:border-red-700";

/** Label + control + hint + error, wired with aria-describedby. */
export function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink/80">{label}</label>
      {children}
      {hint && <p id={`${id}-hint`} className="text-xs text-ink/60">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="text-sm text-red-800">{error}</p>}
    </div>
  );
}

export const describedBy = (id: string, error?: string, hint?: boolean) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
