import type { Metadata } from "next";
import Link from "next/link";
import { formatDate } from "@/components/ArticleCard";
import { prisma } from "@/lib/db";
import { azIncludes } from "@/lib/slug";

export const metadata: Metadata = { title: "Məqalələr" };
export const dynamic = "force-dynamic";

const CATEGORY: Record<string, string> = { tarix: "Tariximiz", "medeni-irs": "Mədəni irsimiz" };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const articles = (await prisma.article.findMany({
    orderBy: [{ date: "desc" }, { id: "desc" }],
    select: { id: true, slug: true, title: true, date: true, categories: true, published: true, views: true },
  })).filter((a) => azIncludes(a.title, q));
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl">Məqalələr</h1>
        <Link href="/admin/meqaleler/yeni/" className="bg-pine px-5 py-2.5 font-semibold text-paper hover:bg-teal">Yeni məqalə</Link>
      </div>
      <form className="mt-6 flex max-w-md gap-2" role="search">
        <label htmlFor="q" className="sr-only">Başlığa görə axtar</label>
        <input id="q" name="q" defaultValue={q} placeholder="Başlığa görə axtar" className="w-full border border-ink/25 bg-white px-3 py-2" />
        <button className="border border-ink/40 px-4 hover:bg-ink hover:text-paper">Axtar</button>
      </form>
      {articles.length === 0 ? (
        <p className="mt-8 text-ink/70">{q ? `"${q}" üzrə məqalə tapılmadı.` : "Hələ məqalə yoxdur."}</p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full text-left md:min-w-[40rem]">
            <thead className="hidden border-b-2 border-ink text-sm text-ink/70 md:table-header-group">
              <tr><th className="py-2 pr-4 font-medium">Başlıq</th><th className="py-2 pr-4 font-medium">Tarix</th><th className="py-2 pr-4 font-medium">Bölmə</th><th className="py-2 pr-4 text-right font-medium">Baxış</th><th className="py-2 font-medium">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {articles.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 md:pr-4">
                    <Link href={`/admin/meqaleler/${a.id}/`} className="font-display text-lg hover:text-teal hover:underline">{a.title}</Link>
                    {/* On a phone the other columns do not fit, so they sit under the title. */}
                    <p className="mt-1 text-sm text-ink/70 md:hidden">
                      {formatDate(a.date.toISOString().slice(0, 10))} · {`${a.views} baxış`}{!a.published && <> · <span className="text-red-800">Gizli</span></>}
                    </p>
                  </td>
                  <td className="hidden whitespace-nowrap py-3 pr-4 text-sm md:table-cell">{formatDate(a.date.toISOString().slice(0, 10))}</td>
                  <td className="hidden py-3 pr-4 text-sm md:table-cell">{a.categories.map((c) => CATEGORY[c] ?? c).join(", ")}</td>
                  <td className="hidden py-3 pr-4 text-right text-sm tabular-nums md:table-cell">{a.views}</td>
                  <td className="hidden py-3 text-sm md:table-cell">{a.published ? "Dərc olunub" : <span className="text-red-800">Gizli</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
