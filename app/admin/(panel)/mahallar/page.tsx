import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Mahallar və kəndlər" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const regions = (await prisma.region.findMany({ include: { _count: { select: { settlements: true } } } }))
    .sort((a, b) => a.name.localeCompare(b.name, "az"));
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl">Mahallar və kəndlər</h1>
        <Link href="/admin/mahallar/yeni/" className="bg-pine px-5 py-2.5 font-semibold text-paper hover:bg-teal">Yeni mahal</Link>
      </div>
      <p className="mt-3 text-ink/70">Kəndləri görmək və əlavə etmək üçün mahalı seçin.</p>
      <ul className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {regions.map((r) => (
          <li key={r.id} className="border-b border-ink/10">
            <Link href={`/admin/mahallar/${r.id}/`} className="flex items-baseline justify-between gap-4 py-3 hover:text-teal">
              <span className="font-display text-xl">{r.name}</span>
              <span className="text-sm text-ink/60">{r._count.settlements} kənd</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
