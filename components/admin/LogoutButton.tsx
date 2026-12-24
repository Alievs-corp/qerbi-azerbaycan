"use client";

import { useId, useRef } from "react";
import { logout } from "@/app/actions/auth";

/** Asks before signing out. Built on <dialog>: the browser traps focus and Escape means staying. */
export function LogoutButton({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const title = useId();
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => ref.current?.showModal()} className={`underline hover:text-chamomile ${className}`}>Çıxış</button>
      <dialog ref={ref} aria-labelledby={title} className="m-auto w-[min(24rem,calc(100vw-2.5rem))] bg-white p-6 text-base text-ink backdrop:bg-ink/60">
        <p id={title} className="text-lg font-medium leading-snug">Çıxış etmək istədiyinizə əminsiniz?</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3 text-sm font-semibold">
          <button type="button" onClick={() => ref.current?.close()} className="border border-ink/25 px-4 py-2 hover:bg-ink/5">Ləğv et</button>
          <form action={logout}>
            <button className="border border-teal bg-teal px-4 py-2 text-white hover:bg-pine">Bəli, çıx</button>
          </form>
        </div>
      </dialog>
    </>
  );
}
