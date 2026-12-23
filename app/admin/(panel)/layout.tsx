import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { requireAdmin } from "@/lib/auth/guard";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false } };

const LINKS = [
  { href: "/admin/", label: "Panel" },
  { href: "/admin/meqaleler/", label: "Məqalələr" },
  { href: "/admin/sexsiyyetler/", label: "Şəxsiyyətlər" },
  { href: "/admin/mahallar/", label: "Mahallar və kəndlər" },
  { href: "/admin/muracietler/", label: "Müraciətlər" },
  { href: "/admin/elaqe/", label: "Əlaqə məlumatları" },
];

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { user } = await requireAdmin();
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      <aside className="bg-pine px-5 py-6 text-paper md:min-h-dvh">
        <Link href="/" className="font-display text-xl">Qərbi <em>Azərbaycan</em></Link>
        <nav aria-label="Admin menyusu" className="mt-8 grid gap-1">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="px-3 py-2 hover:bg-teal hover:text-chamomile">{l.label}</Link>
          ))}
        </nav>
        <form action={logout} className="mt-8 border-t border-paper/15 pt-4 text-sm text-paper/70">
          <p>{user}</p>
          <button className="mt-2 underline hover:text-chamomile">Çıxış</button>
        </form>
      </aside>
      <main id="main" className="px-5 py-8 md:px-10">{children}</main>
    </div>
  );
}
