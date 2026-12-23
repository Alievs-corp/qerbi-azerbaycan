"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Panel menu; marks the section being viewed, sub-pages included. On phones it wraps into short rows. */
export function AdminNav({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin menyusu" className="col-span-2 flex flex-wrap gap-1 text-sm md:mt-8 md:grid md:text-base">
      {links.map((l) => (
        <Link key={l.href} href={l.href} aria-current={(l.href === "/admin/" ? path === l.href : path.startsWith(l.href)) ? "page" : undefined}
          className="px-2.5 py-1.5 hover:bg-teal hover:text-chamomile aria-[current=page]:bg-teal aria-[current=page]:font-semibold aria-[current=page]:text-chamomile md:px-3 md:py-2">
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
