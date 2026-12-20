"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CTA, NAV, isGroup } from "@/lib/nav";
import { MobileMenu } from "./MobileMenu";

export function Logo({ small = false }: { small?: boolean }) {
  return (
    <span className="block font-display uppercase leading-[0.95] tracking-[0.02em]">
      <span className={small ? "text-xl" : "text-[1.45rem] md:text-[1.65rem]"}>Qərbi<br />Azərbaycan</span>
      {!small && <span className="caps mt-1.5 block text-[0.62rem] tracking-[0.3em] text-cream/75">Tarixi yaddaş</span>}
    </span>
  );
}

export function Header() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 text-cream transition-colors duration-500 ${solid ? "bg-wine-deep/90 backdrop-blur-md" : "bg-transparent"}`}>
      <div className={`mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 transition-[padding] duration-500 md:px-10 ${solid ? "py-3" : "py-6 md:py-8"}`}>
        <Link href="/" aria-label="Qərbi Azərbaycan, ana səhifə"><Logo /></Link>
        <nav aria-label="Əsas menyu" className="caps hidden items-center gap-6 whitespace-nowrap text-[0.72rem] tracking-[0.18em] xl:flex">
          {NAV.map((item) =>
            isGroup(item) ? (
              <div key={item.label} className="group relative">
                <button type="button" className="py-3 uppercase tracking-[0.18em] hover:text-gold" aria-haspopup="true">{item.label}</button>
                <ul className="invisible absolute left-1/2 top-full w-64 -translate-x-1/2 rounded-2xl border border-cream/15 bg-wine-deep p-3 normal-case tracking-normal opacity-0 shadow-2xl transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  {item.children.map((c) => (
                    <li key={c.href}><Link href={c.href} className="block rounded-xl px-3 py-2 text-[0.95rem] hover:bg-wine-soft hover:text-gold">{c.label}</Link></li>
                  ))}
                </ul>
              </div>
            ) : (
              <Link key={item.href} href={item.href} className="py-3 hover:text-gold">{item.label}</Link>
            ),
          )}
          <Link href={CTA.href} className="btn-line px-5 py-2.5 text-[0.72rem] tracking-[0.18em]">{CTA.label}</Link>
        </nav>
        <MobileMenu />
      </div>
    </header>
  );
}
