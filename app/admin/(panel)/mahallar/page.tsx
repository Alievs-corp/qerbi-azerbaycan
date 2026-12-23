import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { azIncludes } from "@/lib/slug";

export const metadata: Metadata = { title: "Mahallar və kəndlər" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const villages = q
    ? (await prisma.settlement.findMany({ select: { id: true, regionId: true, name: true, region: { select: { name: true } } }, orderBy: [{ name: "asc" }, { id: "asc" }] }))
        .filter((s) => azIncludes(s.name, q))
    : [];
  const regions = (await prisma.region.findMany({ include: { _count: { select: { settlements: true } } } }))
    .filter((r) => azIncludes(r.name, q))
    .sort((a, b) => a.name.localeCompare(b.name, "az"));
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl">Mahallar və kəndlər</h1>
        <Link href="/admin/mahallar/yeni/" className="bg-pine px-5 py-2.5 font-semibold text-paper hover:bg-teal">Yeni mahal</Link>
      </div>
      <p className="mt-3 text-ink/70">Kəndləri görmək və əlavə etmək üçün mahalı seçin və ya kəndi adı ilə axtarın.</p>
      <form className="mt-6 flex max-w-md gap-2" role="search">
        <label htmlFor="q" className="sr-only">Mahal və ya kənd axtar</label>
        <input id="q" name="q" defaultValue={q} placeholder="Mahal və ya kənd axtar" className="w-full border border-ink/25 bg-white px-3 py-2" />
        <button className="border border-ink/40 px-4 hover:bg-ink hover:text-paper">Axtar</button>
      </form>
      {q && regions.length + villages.length === 0 && <p className="mt-8 text-ink/70">{`"${q}" üzrə mahal və ya kənd tapılmadı.`}</p>}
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
      {villages.length > 0 && (
        <>
          <h2 className="mt-10 font-display text-2xl">Kəndlər ({villages.length})</h2>
          <ul className="mt-4 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {villages.map((s) => (
              <li key={s.id} className="border-b border-ink/10">
                <Link href={`/admin/mahallar/${s.regionId}/kend/${s.id}/`} className="flex items-baseline justify-between gap-4 py-3 hover:text-teal">
                  <span>{s.name}</span>
                  <span className="text-sm text-ink/60">{s.region.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
