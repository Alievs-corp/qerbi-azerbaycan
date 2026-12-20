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
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 text-paper md:px-5 md:pt-4">
      <div className={`mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 rounded-full border border-white/15 pl-5 pr-2 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)] backdrop-blur-xl backdrop-saturate-150 transition-colors duration-300 md:h-16 md:pl-7 ${solid ? "bg-pine/90" : "bg-pine/40"}`}>
        <Link href="/" className="font-display text-lg leading-none md:text-xl">
          Qərbi <em className="not-italic text-zeferan">Azərbaycan</em>
        </Link>
        <nav aria-label="Əsas menyu" className="hidden items-center gap-6 text-[0.92rem] xl:flex">
          {NAV.map((item) =>
            isGroup(item) ? (
              <div key={item.label} className="group relative">
                <button type="button" className="py-5 hover:text-chamomile" aria-haspopup="true">{item.label}</button>
                <ul className="invisible absolute left-1/2 top-full w-60 -translate-x-1/2 rounded-2xl bg-pine p-3 opacity-0 shadow-xl transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  {item.children.map((c) => (
                    <li key={c.href}><Link href={c.href} className="block rounded-xl px-3 py-2 hover:bg-teal hover:text-chamomile">{c.label}</Link></li>
                  ))}
                </ul>
              </div>
            ) : (
              <Link key={item.href} href={item.href} className="py-5 hover:text-chamomile">{item.label}</Link>
            ),
          )}
          <Link href={CTA.href} className="rounded-full bg-zeferan px-5 py-2.5 font-bold text-ink transition-colors hover:bg-white">{CTA.label}</Link>
        </nav>
        <MobileMenu />
      </div>
    </header>
  );
}
