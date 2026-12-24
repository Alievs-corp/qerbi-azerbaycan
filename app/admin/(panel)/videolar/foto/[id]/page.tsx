import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deletePhoto, updatePhoto } from "@/app/actions/photos";
import { AdminForm } from "@/components/admin/AdminForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { PHOTO_FIELDS } from "@/components/admin/forms";
import { prisma } from "@/lib/db";
import { rowId } from "@/lib/row-id";

export const metadata: Metadata = { title: "Fotonu redaktə et" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = rowId((await params).id);
  const p = id ? await prisma.photo.findUnique({ where: { id } }) : null;
  if (!p) notFound();
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">{p.title}</h1>
          <Link href="/foto-video/" className="mt-2 inline-block text-sm underline hover:text-teal">Saytda bax</Link>
        </div>
        <DeleteButton action={deletePhoto.bind(null, p.id)} label="Fotonu sil" confirmText={`"${p.title}" silinsin? Bunu geri qaytarmaq olmur.`} />
      </div>
      <AdminForm fields={PHOTO_FIELDS} action={updatePhoto.bind(null, p.id)} submitLabel="Dəyişiklikləri saxla" cancelHref="/admin/videolar/"
        initial={{ image: p.image, title: p.title, place: p.place ?? "", description: p.description ?? "" }} />
    </>
  );
}
