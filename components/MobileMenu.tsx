"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ContactInfo } from "@/lib/contact";
import { CTA, NAV, type NavLink, isGroup } from "@/lib/nav";
import { Logo } from "./Header";

const icon = { viewBox: "0 0 24 24", "aria-hidden": true, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" } as const;
const row = "nav-link flex w-full items-center justify-between gap-4 text-left aria-[current=page]:text-[#95541c]";

/** On a small phone an unfolded group would end below the edge. */
const showWhole = (el: HTMLElement | null) => el?.scrollIntoView({ block: "nearest" });

/**
 * Full-screen menu built on <dialog>: the browser traps focus and closes it on Escape.
 * The two groups stay folded so that only the main sections compete for attention; sending material and calling never scroll away.
 */
export function MobileMenu({ contact }: { contact: ContactInfo }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const [group, setGroup] = useState("");
  const close = () => ref.current?.close();
  // The phone's own back button changes the page without touching the menu.
  useEffect(() => ref.current?.close(), [path]);

  const isHere = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  function open() {
    setGroup(NAV.find((i) => isGroup(i) && i.children.some((c) => isHere(c.href)))?.label ?? "");
    ref.current?.showModal();
    showWhole(ref.current?.querySelector<HTMLElement>("[aria-current]") ?? null);
  }
  const item = ({ href, label }: NavLink, className: string) => (
    <Link href={href} onClick={close} aria-current={isHere(href) ? "page" : undefined} className={`${row} ${className}`}>
      {label}
      {isHere(href) && <span aria-hidden="true" className="shrink-0 text-xs">Buradasınız</span>}
    </Link>
  );

  return (
    <>
      <button type="button" onClick={open} className="btn-line grid size-11 place-items-center p-0 xl:hidden" aria-haspopup="dialog" aria-label="Menyu">
        <svg {...icon} className="size-6"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
      <dialog ref={ref} aria-label="Menyu" className="m-0 h-dvh max-h-none w-screen max-w-none menu-light bg-bone p-0 text-ink backdrop:bg-coal">
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 items-center justify-between px-5 py-4">
            <Logo small />
            <button type="button" onClick={close} aria-label="Bağla" className="btn-line on-light grid size-11 place-items-center p-0">
              <svg {...icon} className="size-6"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <nav aria-label="Mobil menyu" className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <ul className="text-lg">
              {[{ label: "Ana səhifə", href: "/" }, ...NAV].map((i) => (
                <li key={i.label} className="border-b border-ink/10">
                  {!isGroup(i) ? item(i, "min-h-13 px-5 py-2") : (
                    <>
                      <button type="button" aria-expanded={group === i.label} onClick={() => setGroup(group === i.label ? "" : i.label)} className={`${row} min-h-13 px-5 py-2`}>
                        {i.label}
                        <svg {...icon} className={`size-5 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${group === i.label ? "rotate-180" : ""}`}><path d="m6 9 6 6 6-6" /></svg>
                      </button>
                      {group === i.label && (
                        <div ref={showWhole} role="group" aria-label={i.label} className="bg-ink/5 py-1.5 text-base">
                          {i.children.map((c) => <div key={c.href}>{item(c, "min-h-11 py-2 pl-9 pr-5")}</div>)}
                        </div>
                      )}
                    </>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex shrink-0 gap-2.5 border-t border-ink/15 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
            <Link href={CTA.href} onClick={close} className="flex min-h-12 flex-1 items-center justify-center rounded-full bg-amber px-4 text-center font-bold text-coal">{CTA.label}</Link>
            <a href={`tel:${contact.tel}`} aria-label={`Zəng et: ${contact.phone}`} className="flex min-h-12 items-center rounded-full border border-ink/50 px-5">Zəng et</a>
          </div>
        </div>
      </dialog>
    </>
  );
}
