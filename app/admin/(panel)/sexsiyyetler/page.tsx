import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { azIncludes } from "@/lib/slug";
import { withBase } from "@/lib/base";

export const metadata: Metadata = { title: "Şəxsiyyətlər" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const people = (await prisma.person.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: { id: true, name: true, years: true, image: true },
  })).filter((p) => azIncludes(p.name, q));
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl">Şəxsiyyətlər</h1>
        <Link href="/admin/sexsiyyetler/yeni/" className="bg-pine px-5 py-2.5 font-semibold text-paper hover:bg-teal">Yeni şəxsiyyət</Link>
      </div>
      <form className="mt-6 flex max-w-md gap-2" role="search">
        <label htmlFor="q" className="sr-only">Ada görə axtar</label>
        <input id="q" name="q" defaultValue={q} placeholder="Ada görə axtar" className="w-full border border-ink/25 bg-white px-3 py-2" />
        <button className="border border-ink/40 px-4 hover:bg-ink hover:text-paper">Axtar</button>
      </form>
      {people.length === 0 ? (
        <p className="mt-8 text-ink/70">{q ? `"${q}" üzrə şəxsiyyət tapılmadı.` : "Hələ şəxsiyyət yoxdur."}</p>
      ) : (
        <ul className="mt-8 divide-y divide-ink/10">
          {people.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/sexsiyyetler/${p.id}/`} className="flex items-center gap-4 py-3 hover:bg-white/60">
                {p.image ? <img src={withBase(p.image)} alt="" className="size-12 object-cover" /> : <span className="size-12 bg-teal/20" />}
                <span className="font-display text-lg">{p.name}</span>
                {p.years && <span className="text-sm text-ink/60">{p.years}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
