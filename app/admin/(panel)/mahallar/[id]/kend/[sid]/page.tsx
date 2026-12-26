import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteSettlement, updateSettlement } from "@/app/actions/regions";
import { AdminForm } from "@/components/admin/AdminForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { villageFields } from "@/components/admin/forms";
import { blocksToText } from "@/lib/blocks";
import { prisma } from "@/lib/db";
import { rowId } from "@/lib/row-id";
import { youtubeLines } from "@/lib/youtube";
import type { Block } from "@/lib/types";

export const metadata: Metadata = { title: "Kəndi redaktə et" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string; sid: string }> }) {
  const { id, sid } = await params;
  const key = rowId(sid);
  const s = key ? await prisma.settlement.findUnique({ where: { id: key }, include: { region: true } }) : null;
  if (!s || String(s.regionId) !== id) notFound();
  const body = s.body as Block[];
  // A body that only repeats the summary is shown empty, so the form matches what the admin typed.
  const bodyText = body.length === 1 && body[0].type === "p" && body[0].text === s.summary ? "" : blocksToText(body);
  return (
    <>
      <p className="text-sm">
        <Link href="/admin/mahallar/" className="underline hover:text-teal">Mahallar</Link> /{" "}
        <Link href={`/admin/mahallar/${s.regionId}/`} className="underline hover:text-teal">{s.region.name}</Link> / {s.name}
      </p>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">{s.name}</h1>
          <Link href={`/mahallar/${s.region.slug}/${s.slug}/`} className="mt-2 inline-block text-sm underline hover:text-teal">Saytda bax</Link>
        </div>
        <DeleteButton action={deleteSettlement.bind(null, s.id)} label="Kəndi sil" confirmText={`"${s.name}" kəndi silinsin? Bunu geri qaytarmaq olmur.`} />
      </div>
      <AdminForm fields={villageFields(s.region.slug)} action={updateSettlement.bind(null, s.id)} submitLabel="Dəyişiklikləri saxla"
        cancelHref={`/admin/mahallar/${s.regionId}/`}
        initial={{ name: s.name, slug: s.slug, summary: s.summary, body: bodyText, status: s.status ?? "", image: s.image ?? "", videos: youtubeLines(s.videos) }} />
    </>
  );
}
