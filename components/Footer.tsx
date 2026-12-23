import Link from "next/link";
import type { CSSProperties } from "react";
import { getContact } from "@/lib/content";
import { CTA, NAV, isGroup } from "@/lib/nav";
import { Logo } from "./Header";
import { PhotoBackdrop } from "./PhotoBackdrop";

export async function Footer() {
  const contact = await getContact();
  const top = NAV.filter((i) => !isGroup(i));
  const groups = NAV.filter(isGroup);
  return (
    <footer className="relative isolate flow-root overflow-clip bg-coal text-bone">
      <PhotoBackdrop name="goyce" />
      <div className="mx-auto grid max-w-[95rem] gap-12 px-5 pb-16 pt-20 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div data-reveal="up">
          <Logo />
          <p className="lead-caps mt-6 max-w-xs text-bone/90">Qərbi Azərbaycanın tarixi, mahalları, kəndləri və insanları haqqında rəqəmsal arxiv.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={`tel:${contact.tel}`} className="btn-line">{contact.phone}</a>
            <Link href={CTA.href} className="btn-line">{CTA.label}</Link>
          </div>
          {(contact.email || contact.address) && (
            <div className="mt-5 grid max-w-xs gap-1 text-[0.92rem] text-bone/90">
              {contact.email && <a href={`mailto:${contact.email}`} className="nav-link justify-self-start break-all">{contact.email}</a>}
              {contact.address && <p className="whitespace-pre-line">{contact.address}</p>}
            </div>
          )}
        </div>
        <FooterList title="Portal" links={top.map((i) => i as { label: string; href: string })} delay={120} />
        {groups.map((g, i) => <FooterList key={g.label} title={g.label} links={g.children} delay={240 + i * 120} />)}
      </div>
      {/* One block for both: on a phone the name alone sits too low on the page to count as scrolled into view. */}
      <div data-reveal="up">
        <div className="mx-auto flex max-w-[95rem] flex-wrap justify-between gap-4 border-t border-bone/25 px-5 py-5 text-[0.8rem] text-bone/80 md:px-10">
          <p>© 2026 Qərbi Azərbaycan</p>
          <Link href="/foto-menbeleri/" className="group"><span className="nav-link draw-underline">Foto mənbələri</span></Link>
        </div>
        {/* The name set across the full width, its foot cut by the page bottom. */}
        <p aria-hidden="true" className="-mb-[0.18em] select-none whitespace-nowrap px-3 text-center text-[9.4vw] font-medium uppercase leading-none tracking-[-0.03em] text-bone/[0.14]">
          Qərbi Azərbaycan
        </p>
      </div>
    </footer>
  );
}

/** A column of links that rise in one by one; `delay` (ms) staggers the columns. */
function FooterList({ title, links, delay }: { title: string; links: { label: string; href: string }[]; delay: number }) {
  return (
    <div style={{ "--delay": `${delay}ms` } as CSSProperties}>
      <p data-reveal="rise" className="caps text-bone/75">{title}</p>
      <ul data-reveal="up" className="mt-5 grid gap-2 text-[0.92rem] text-bone/95">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="group inline-flex items-baseline gap-2">
              <span className="nav-link draw-underline">{l.label}</span>
              <span aria-hidden="true" className="-translate-x-2 text-amber opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
