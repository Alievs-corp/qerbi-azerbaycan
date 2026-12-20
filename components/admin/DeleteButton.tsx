"use client";

/** Submits `action` after a confirm() so nothing is deleted by a stray click. */
export function DeleteButton({ action, label = "Sil", confirmText }: { action: () => Promise<void>; label?: string; confirmText: string }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(confirmText)) e.preventDefault(); }}>
      <button className="border border-red-800 px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-800 hover:text-white">{label}</button>
    </form>
  );
}
