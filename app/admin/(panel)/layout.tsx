import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { Notice } from "@/components/admin/Notice";
import { requireAdmin } from "@/lib/auth/guard";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false } };

const LINKS = [
  { href: "/admin/", label: "Panel" },
  { href: "/admin/meqaleler/", label: "Məqalələr" },
  { href: "/admin/sexsiyyetler/", label: "Şəxsiyyətlər" },
  { href: "/admin/mahallar/", label: "Mahallar və kəndlər" },
  { href: "/admin/videolar/", label: "Foto və video" },
  { href: "/admin/reklamlar/", label: "Reklamlar" },
  { href: "/admin/muracietler/", label: "Müraciətlər" },
  { href: "/admin/elaqe/", label: "Əlaqə məlumatları" },
];

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { user } = await requireAdmin();
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      <aside className="grid grid-cols-[1fr_auto] items-center gap-3 bg-pine px-5 py-3 text-paper md:block md:min-h-dvh md:py-6">
        <Link href="/" className="font-display text-xl">Qərbi <em>Azərbaycan</em></Link>
        <div className="text-sm text-paper/70 md:hidden"><LogoutButton /></div>
        <AdminNav links={LINKS} />
        <div className="mt-8 hidden border-t border-paper/15 pt-4 text-sm text-paper/70 md:block">
          <p>{user}</p>
          <LogoutButton className="mt-2" />
        </div>
      </aside>
      <main id="main" className="min-w-0 px-5 py-8 md:px-10">{children}</main>
      <Suspense><Notice /></Suspense>
    </div>
  );
}
