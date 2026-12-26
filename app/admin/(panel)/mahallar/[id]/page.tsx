import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteRegion, updateRegion } from "@/app/actions/regions";
import { AdminForm } from "@/components/admin/AdminForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { REGION_FIELDS } from "@/components/admin/forms";
import { prisma } from "@/lib/db";
import { rowId } from "@/lib/row-id";
import { youtubeLines } from "@/lib/youtube";

export const metadata: Metadata = { title: "Mahal" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = rowId((await params).id);
  const r = id
    ? await prisma.region.findUnique({ where: { id }, include: { settlements: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] } } })
    : null;
  if (!r) notFound();
  return (
    <>
      <p className="text-sm"><Link href="/admin/mahallar/" className="underline hover:text-teal">Mahallar</Link> / {r.name}</p>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">{r.name}</h1>
          <Link href={`/mahallar/${r.slug}/`} className="mt-2 inline-block text-sm underline hover:text-teal">Saytda bax</Link>
        </div>
        {r.settlements.length === 0 ? (
          <DeleteButton action={deleteRegion.bind(null, r.id)} label="Mahalı sil" confirmText={`"${r.name}" mahalı silinsin? Bunu geri qaytarmaq olmur.`} />
        ) : (
          <p className="max-w-xs text-right text-sm text-ink/60">Mahalı silmək üçün əvvəlcə onun kəndlərini silin.</p>
        )}
      </div>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-2xl">Kəndlər ({r.settlements.length})</h2>
          <Link href={`/admin/mahallar/${r.id}/kend/yeni/`} className="bg-pine px-4 py-2 text-sm font-semibold text-paper hover:bg-teal">Yeni kənd</Link>
        </div>
        {r.settlements.length === 0 ? (
          <p className="mt-4 text-ink/70">Bu mahalda hələ kənd yoxdur.</p>
        ) : (
          <ul className="mt-4 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
            {r.settlements.map((s) => (
              <li key={s.id} className="border-b border-ink/10">
                <Link href={`/admin/mahallar/${r.id}/kend/${s.id}/`} className="block py-2 hover:text-teal">{s.name}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-14 border-t border-ink/15 pt-8">
        <h2 className="font-display text-2xl">Mahal haqqında</h2>
        <AdminForm fields={REGION_FIELDS} action={updateRegion.bind(null, r.id)} submitLabel="Dəyişiklikləri saxla" cancelHref="/admin/mahallar/"
          initial={{ name: r.name, slug: r.slug, summary: r.summary, source: r.source ?? "", image: r.image ?? "", videos: youtubeLines(r.videos) }} />
      </section>
    </>
  );
}
