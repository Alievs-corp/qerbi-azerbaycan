"use client";

import Link from "next/link";
import { useRef } from "react";
import { CTA, NAV, PHONE, isGroup } from "@/lib/nav";
import { Logo } from "./Header";

/** Full-screen menu built on <dialog>: the browser traps focus and closes it on Escape. */
export function MobileMenu() {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="btn-line px-5 py-2.5 xl:hidden" aria-haspopup="dialog">
        Menyu
      </button>
      <dialog ref={ref} aria-label="Menyu" className="m-0 h-dvh max-h-none w-screen max-w-none bg-wine-deep p-0 text-cream backdrop:bg-wine-deep">
        <div className="flex h-full flex-col overflow-y-auto px-6 pb-10 pt-6">
          <div className="flex items-center justify-between">
            <Logo small />
            <button type="button" onClick={close} className="caps px-1 py-2">Bağla</button>
          </div>
          <nav aria-label="Mobil menyu" className="mt-10 grid gap-8">
            <ul className="grid gap-2 font-display text-4xl">
              <li><Link href="/" onClick={close}>Ana səhifə</Link></li>
              {NAV.filter((i) => !isGroup(i)).map((i) => !isGroup(i) && (
                <li key={i.href}><Link href={i.href} onClick={close}>{i.label}</Link></li>
              ))}
            </ul>
            {NAV.filter(isGroup).map((g) => (
              <div key={g.label}>
                <p className="caps text-gold">{g.label}</p>
                <ul className="mt-3 grid gap-2 text-lg">
                  {g.children.map((c) => <li key={c.href}><Link href={c.href} onClick={close}>{c.label}</Link></li>)}
                </ul>
              </div>
            ))}
          </nav>
          <div className="mt-auto pt-10">
            <Link href={CTA.href} onClick={close} className="btn-line">{CTA.label}</Link>
            <p className="mt-6 text-cream/70">Telefon: <a href={`tel:${PHONE.tel}`} className="underline">{PHONE.display}</a></p>
          </div>
        </div>
      </dialog>
    </>
  );
}
