import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deleteAd, updateAd } from "@/app/actions/ads";
import { AdminForm } from "@/components/admin/AdminForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { AD_FIELDS } from "@/components/admin/forms";
import { AD_STATUS, adStatus } from "@/lib/ads";
import { prisma } from "@/lib/db";
import { rowId } from "@/lib/row-id";
import { bakuDay } from "@/lib/visits";

export const metadata: Metadata = { title: "Reklamı redaktə et" };
export const dynamic = "force-dynamic";

const day = (d: Date | null) => d?.toISOString().slice(0, 10) ?? "";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = rowId((await params).id);
  const ad = id ? await prisma.ad.findUnique({ where: { id } }) : null;
  if (!ad) notFound();
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">{ad.name}</h1>
          <p className="mt-2 text-sm text-ink/70">{AD_STATUS[adStatus(ad, bakuDay())]}</p>
        </div>
        <DeleteButton action={deleteAd.bind(null, ad.id)} label="Reklamı sil" confirmText={`"${ad.name}" silinsin? Bunu geri qaytarmaq olmur.`} />
      </div>
      <AdminForm fields={AD_FIELDS} action={updateAd.bind(null, ad.id)} submitLabel="Dəyişiklikləri saxla" cancelHref="/admin/reklamlar/"
        initial={{
          source: ad.fileId ? "fayl" : ad.embed ? "link" : "sekil", embed: ad.embed ?? "", file: ad.fileId ?? "", poster: ad.poster ?? "", image: ad.image ?? "", name: ad.name, link: ad.link ?? "",
          places: ad.places.join(" "), startsOn: day(ad.startsOn), endsOn: day(ad.endsOn), active: ad.active ? "on" : "",
        }} />
    </>
  );
}
