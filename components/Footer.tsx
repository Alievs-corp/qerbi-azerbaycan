import Link from "next/link";
import { CarpetBand } from "@/components/CarpetBand";
import { CTA, NAV, PHONE, isGroup } from "@/lib/nav";

export function Footer() {
  const top = NAV.filter((i) => !isGroup(i));
  const groups = NAV.filter(isGroup);
  return (
    <footer className="grain bg-pine text-paper">
      <CarpetBand />
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div>
          <p className="font-display text-3xl leading-tight">Qərbi <em>Azərbaycan</em></p>
          <p className="mt-3 max-w-xs text-paper/70">Tariximiz, yaddaşımız, irsimiz.</p>
          <p className="mt-6">
            <a href={`tel:${PHONE.tel}`} className="text-chamomile hover:underline">{PHONE.display}</a>
          </p>
          <Link href={CTA.href} className="ticket mt-6 inline-block bg-chamomile px-6 py-3 font-semibold text-pine hover:bg-white">{CTA.label}</Link>
        </div>
        <FooterList title="Portal" links={top.map((i) => i as { label: string; href: string })} />
        {groups.map((g) => <FooterList key={g.label} title={g.label} links={g.children} />)}
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 border-t border-paper/15 px-5 py-6 text-sm text-paper/60 md:px-10">
        <p>© 2026 Qərbi Azərbaycan</p>
        <Link href="/foto-menbeleri/" className="hover:text-paper">Foto mənbələri</Link>
      </div>
    </footer>
  );
}

function FooterList({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <p className="font-display text-lg italic text-chamomile">{title}</p>
      <ul className="mt-4 grid gap-2 text-paper/80">
        {links.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-paper">{l.label}</Link></li>)}
      </ul>
    </div>
  );
}
