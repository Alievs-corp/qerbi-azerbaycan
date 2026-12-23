"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type Props = { label: string; links: { label: string; href: string }[]; className: string };

/**
 * A menu label with a drop-down. The mouse opens it by hovering and closes it by leaving, whatever was clicked meanwhile;
 * touch and the keyboard toggle it. Escape, choosing a link, or moving the focus elsewhere closes it.
 */
export function NavGroup({ label, links, className }: Props) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const byMouse = useRef(false);
  return (
    <div ref={box} className="group relative"
      onPointerEnter={(e) => { if (e.pointerType === "mouse") { byMouse.current = true; setOpen(true); } }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") { byMouse.current = false; setOpen(false); } }}
      onBlur={(e) => { if (!byMouse.current && !box.current?.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape" && open) { setOpen(false); button.current?.focus(); } }}>
      {/* detail is 0 when the click comes from the keyboard. */}
      <button ref={button} type="button" aria-expanded={open} className={`${className} inline-flex items-center gap-1.5`}
        onClick={(e) => setOpen(byMouse.current && e.detail > 0 ? true : !open)}>
        {label}
        <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m2 4 4 4 4-4" />
        </svg>
      </button>
      <ul className={`menu-panel absolute z-10 left-1/2 top-full w-60 -translate-x-1/2 rounded-xl p-2 shadow-2xl transition duration-200 ease-out ${open ? "visible opacity-100" : "invisible opacity-0"}`}>
        {links.map((c) => (
          <li key={c.href}>
            <Link href={c.href} onClick={() => setOpen(false)} className="nav-link block rounded-lg px-3 py-2 text-[0.88rem] text-bone">{c.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
