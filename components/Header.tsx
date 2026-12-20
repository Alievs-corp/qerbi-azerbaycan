"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CTA, NAV, isGroup } from "@/lib/nav";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 text-paper transition-colors duration-300 ${solid ? "bg-pine/95 backdrop-blur" : "bg-transparent"}`}>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 md:px-10">
        <Link href="/" className="font-display text-xl leading-none md:text-2xl">
          Qərbi <em className="italic">Azərbaycan</em>
        </Link>
        <nav aria-label="Əsas menyu" className="hidden items-center gap-6 text-[0.92rem] xl:flex">
          {NAV.map((item) =>
            isGroup(item) ? (
              <div key={item.label} className="group relative">
                <button type="button" className="py-6 hover:text-chamomile" aria-haspopup="true">{item.label}</button>
                <ul className="invisible absolute left-1/2 top-full w-60 -translate-x-1/2 bg-pine p-3 opacity-0 shadow-xl transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  {item.children.map((c) => (
                    <li key={c.href}><Link href={c.href} className="block px-3 py-2 hover:bg-teal hover:text-chamomile">{c.label}</Link></li>
                  ))}
                </ul>
              </div>
            ) : (
              <Link key={item.href} href={item.href} className="py-6 hover:text-chamomile">{item.label}</Link>
            ),
          )}
          <Link href={CTA.href} className="ticket bg-chamomile px-5 py-2 font-semibold text-pine hover:bg-white">{CTA.label}</Link>
        </nav>
        <MobileMenu />
      </div>
    </header>
  );
}
