"use client";

import Link from "next/link";
import { useRef } from "react";
import type { ContactInfo } from "@/lib/contact";
import { CTA, NAV, isGroup } from "@/lib/nav";
import { Logo } from "./Header";

/** Full-screen menu built on <dialog>: the browser traps focus and closes it on Escape. */
export function MobileMenu({ contact }: { contact: ContactInfo }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="btn-line grid size-11 place-items-center p-0 xl:hidden" aria-haspopup="dialog" aria-label="Menyu">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      <dialog ref={ref} aria-label="Menyu" className="m-0 h-dvh max-h-none w-screen max-w-none bg-coal p-0 text-bone backdrop:bg-coal">
        <div className="flex h-full flex-col overflow-y-auto px-5 pb-10 pt-5">
          <div className="flex items-center justify-between">
            <Logo small />
            <button type="button" onClick={close} className="btn-line px-4 py-2.5">Bağla</button>
          </div>
          <nav aria-label="Mobil menyu" className="mt-10 grid gap-10">
            <ul className="grid gap-1 text-[1.6rem] font-medium uppercase leading-[1.18]">
              <li><Link href="/" onClick={close} className="nav-link">Ana səhifə</Link></li>
              {NAV.filter((i) => !isGroup(i)).map((i) => !isGroup(i) && (
                <li key={i.href}><Link href={i.href} onClick={close} className="nav-link">{i.label}</Link></li>
              ))}
            </ul>
            {NAV.filter(isGroup).map((g) => (
              <div key={g.label}>
                <p className="caps text-bone/50">{g.label}</p>
                <ul className="mt-3 grid gap-2 text-lg">
                  {g.children.map((c) => <li key={c.href}><Link href={c.href} onClick={close} className="nav-link">{c.label}</Link></li>)}
                </ul>
              </div>
            ))}
          </nav>
          <div className="mt-auto pt-10">
            <Link href={CTA.href} onClick={close} className="btn-line">{CTA.label}</Link>
            <p className="mt-6 text-bone/60">Telefon: <a href={`tel:${contact.tel}`} className="text-bone underline underline-offset-4">{contact.phone}</a></p>
          </div>
        </div>
      </dialog>
    </>
  );
}
