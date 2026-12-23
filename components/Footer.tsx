import Link from "next/link";
import { CTA, NAV, PHONE, isGroup } from "@/lib/nav";
import { Logo } from "./Header";

export function Footer() {
  const top = NAV.filter((i) => !isGroup(i));
  const groups = NAV.filter(isGroup);
  return (
    <footer className="overflow-hidden bg-coal text-bone">
      <div className="mx-auto grid max-w-[95rem] gap-12 px-5 pb-16 pt-20 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div>
          <Logo />
          <p className="lead-caps mt-6 max-w-xs text-bone/60">Qərbi Azərbaycanın tarixi, mahalları, kəndləri və insanları haqqında rəqəmsal arxiv.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={`tel:${PHONE.tel}`} className="btn-line">{PHONE.display}</a>
            <Link href={CTA.href} className="btn-line">{CTA.label}</Link>
          </div>
        </div>
        <FooterList title="Portal" links={top.map((i) => i as { label: string; href: string })} />
        {groups.map((g) => <FooterList key={g.label} title={g.label} links={g.children} />)}
      </div>
      <div className="mx-auto flex max-w-[95rem] flex-wrap justify-between gap-4 border-t border-bone/10 px-5 py-5 text-[0.8rem] text-bone/50 md:px-10">
        <p>© 2026 Qərbi Azərbaycan</p>
        <Link href="/foto-menbeleri/" className="hover:text-bone">Foto mənbələri</Link>
      </div>
      {/* The name set across the full width, its foot cut by the page bottom. */}
      <p aria-hidden="true" className="-mb-[0.18em] select-none whitespace-nowrap px-3 text-center text-[9.4vw] font-medium uppercase leading-none tracking-[-0.03em] text-bone/[0.07]">
        Qərbi Azərbaycan
      </p>
    </footer>
  );
}

function FooterList({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <p className="caps text-bone/45">{title}</p>
      <ul className="mt-5 grid gap-2 text-[0.92rem] text-bone/80">
        {links.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-bone">{l.label}</Link></li>)}
      </ul>
    </div>
  );
}
