import Link from "next/link";
import { CTA, NAV, PHONE, isGroup } from "@/lib/nav";
import { Logo } from "./Header";

export function Footer() {
  const top = NAV.filter((i) => !isGroup(i));
  const groups = NAV.filter(isGroup);
  return (
    <footer className="bg-wine-deep text-cream">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div>
          <Logo />
          <p className="mt-6">
            <a href={`tel:${PHONE.tel}`} className="font-display text-2xl text-gold hover:underline">{PHONE.display}</a>
          </p>
          <Link href={CTA.href} className="btn-line mt-6">{CTA.label}</Link>
        </div>
        <FooterList title="Portal" links={top.map((i) => i as { label: string; href: string })} />
        {groups.map((g) => <FooterList key={g.label} title={g.label} links={g.children} />)}
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 border-t border-cream/15 px-5 py-6 text-sm text-cream/60 md:px-10">
        <p>© 2026 Qərbi Azərbaycan</p>
        <Link href="/foto-menbeleri/" className="hover:text-cream">Foto mənbələri</Link>
      </div>
    </footer>
  );
}

function FooterList({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <p className="caps text-gold">{title}</p>
      <ul className="mt-5 grid gap-2 text-cream/80">
        {links.map((l) => <li key={l.href}><Link href={l.href} className="hover:text-cream">{l.label}</Link></li>)}
      </ul>
    </div>
  );
}
