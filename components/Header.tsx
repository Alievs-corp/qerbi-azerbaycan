"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ContactInfo } from "@/lib/contact";
import { CTA, NAV, isGroup } from "@/lib/nav";
import { MobileMenu } from "./MobileMenu";

/** The mark: an eight-pointed star drawn as two squares, one turned 45°. */
export function Mark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M5.6 5.6h12.8v12.8H5.6z" />
      <path d="M12 2.95 21.05 12 12 21.05 2.95 12z" />
    </svg>
  );
}

/** The wordmark: two lines of bold serif capitals, in its own typeface. */
export function Logo({ small = false }: { small?: boolean }) {
  return (
    <span className="block font-logo font-[700] uppercase leading-[0.95] tracking-[0.02em]">
      <span className={small ? "text-2xl" : "text-[1.6rem] md:text-[1.9rem]"}>Qərbi<br />Azərbaycan</span>
      {!small && <span className="caps mt-1.5 block text-[0.7rem] font-[700] tracking-[0.3em] opacity-85">Tarixi yaddaş</span>}
    </span>
  );
}

const link = "nav-link menu-link px-3 py-2 font-bold text-bone/90";

export function Header({ contact }: { contact: ContactInfo }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 text-bone transition-colors duration-500 ${solid ? "bg-coal/95 backdrop-blur-md" : "bg-transparent"}`}>
      <div className={`mx-auto flex max-w-[95rem] items-center justify-between gap-6 px-5 transition-[padding] duration-500 md:px-10 ${solid ? "py-3" : "py-5 md:py-6"}`}>
        <Link href="/" aria-label="Qərbi Azərbaycan, ana səhifə" className="nav-link"><Logo /></Link>
        <nav aria-label="Əsas menyu" className="hidden items-center gap-1 whitespace-nowrap text-[0.9rem] xl:flex 2xl:text-[1rem]">
          <Link href="/" className={link}>Ana səhifə</Link>
          {NAV.map((item) =>
            isGroup(item) ? (
              <div key={item.label} className="group relative">
                <button type="button" className={link} aria-haspopup="true">{item.label}</button>
                <ul className="invisible absolute left-1/2 top-full w-60 -translate-x-1/2 rounded-xl border border-bone/10 bg-coal/95 p-2 opacity-0 shadow-2xl backdrop-blur transition duration-200 ease-out group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  {item.children.map((c) => (
                    <li key={c.href}><Link href={c.href} className="nav-link block rounded-lg px-3 py-2 text-[0.88rem] text-bone/80">{c.label}</Link></li>
                  ))}
                </ul>
              </div>
            ) : (
              <Link key={item.href} href={item.href} className={link}>{item.label}</Link>
            ),
          )}
        </nav>
        <div className="flex items-center gap-2">
          <Link href={CTA.href} className="nav-link menu-link hidden whitespace-nowrap px-3 py-2 text-[0.9rem] font-bold text-bone/90 xl:inline-block 2xl:text-[1rem]">{CTA.label}</Link>
          <MobileMenu contact={contact} />
        </div>
      </div>
      <span aria-hidden="true" className="scroll-progress" />
    </header>
  );
}
