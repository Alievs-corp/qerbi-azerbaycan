import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deletePerson, updatePerson } from "@/app/actions/people";
import { AdminForm } from "@/components/admin/AdminForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { PERSON_FIELDS } from "@/components/admin/forms";
import { blocksToText } from "@/lib/blocks";
import { prisma } from "@/lib/db";
import { rowId } from "@/lib/row-id";
import { youtubeLines } from "@/lib/youtube";
import type { Block } from "@/lib/types";

export const metadata: Metadata = { title: "Şəxsiyyəti redaktə et" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = rowId((await params).id);
  const p = id ? await prisma.person.findUnique({ where: { id } }) : null;
  if (!p) notFound();
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">{p.name}</h1>
          <Link href={`/sexsiyyetler/${p.slug}/`} className="mt-2 inline-block text-sm underline hover:text-teal">Saytda bax</Link>
        </div>
        <DeleteButton action={deletePerson.bind(null, p.id)} label="Şəxsiyyəti sil" confirmText={`"${p.name}" silinsin? Bunu geri qaytarmaq olmur.`} />
      </div>
      <AdminForm fields={PERSON_FIELDS} action={updatePerson.bind(null, p.id)} submitLabel="Dəyişiklikləri saxla" cancelHref="/admin/sexsiyyetler/"
        initial={{ name: p.name, slug: p.slug, years: p.years ?? "", image: p.image ?? "", excerpt: p.excerpt ?? "", body: blocksToText(p.body as Block[]), videos: youtubeLines(p.videos) }} />
    </>
  );
}
