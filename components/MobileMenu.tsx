"use client";

import Link from "next/link";
import { useRef } from "react";
import { CTA, NAV, PHONE, isGroup } from "@/lib/nav";

/** Full-screen menu built on <dialog>: the browser traps focus and closes it on Escape. */
export function MobileMenu() {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="rounded-full bg-white/10 px-4 py-2 text-[0.95rem] font-semibold xl:hidden" aria-haspopup="dialog">
        Menyu
      </button>
      <dialog ref={ref} aria-label="Menyu" className="topo-light m-0 h-dvh max-h-none w-screen max-w-none bg-pine p-0 text-paper backdrop:bg-pine">
        <div className="flex h-full flex-col overflow-y-auto px-6 pb-10 pt-5">
          <div className="flex items-center justify-between">
            <span className="font-display text-xl">Qərbi <em className="not-italic text-zeferan">Azərbaycan</em></span>
            <button type="button" onClick={close} className="px-1 py-2 font-semibold">Bağla</button>
          </div>
          <nav aria-label="Mobil menyu" className="mt-10 grid gap-8">
            <ul className="grid gap-3 font-display text-3xl">
              <li><Link href="/" onClick={close}>Ana səhifə</Link></li>
              {NAV.filter((i) => !isGroup(i)).map((i) => !isGroup(i) && (
                <li key={i.href}><Link href={i.href} onClick={close}>{i.label}</Link></li>
              ))}
            </ul>
            {NAV.filter(isGroup).map((g) => (
              <div key={g.label}>
                <p className="text-sm text-paper/60">{g.label}</p>
                <ul className="mt-2 grid gap-2 text-lg">
                  {g.children.map((c) => <li key={c.href}><Link href={c.href} onClick={close}>{c.label}</Link></li>)}
                </ul>
              </div>
            ))}
          </nav>
          <div className="mt-auto pt-10">
            <Link href={CTA.href} onClick={close} className="inline-block rounded-full bg-zeferan px-7 py-3.5 font-bold text-ink">{CTA.label}</Link>
            <p className="mt-6 text-paper/70">Telefon: <a href={`tel:${PHONE.tel}`} className="underline">{PHONE.display}</a></p>
          </div>
        </div>
      </dialog>
    </>
  );
}
