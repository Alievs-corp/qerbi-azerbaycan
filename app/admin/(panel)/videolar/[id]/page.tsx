import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteVideo, updateVideo } from "@/app/actions/videos";
import { AdminForm } from "@/components/admin/AdminForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { VIDEO_FIELDS } from "@/components/admin/forms";
import { prisma } from "@/lib/db";
import { rowId } from "@/lib/row-id";
import { youtubeLink } from "@/lib/youtube";

export const metadata: Metadata = { title: "Videonu redaktə et" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = rowId((await params).id);
  const v = id ? await prisma.video.findUnique({ where: { id } }) : null;
  if (!v) notFound();
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">{v.title}</h1>
          <Link href={v.pages[0] ?? "/foto-video/"} className="mt-2 inline-block text-sm underline hover:text-teal">Saytda bax</Link>
        </div>
        <DeleteButton action={deleteVideo.bind(null, v.id)} label="Videonu sil" confirmText={`"${v.title}" silinsin? Bunu geri qaytarmaq olmur.`} />
      </div>
      <AdminForm fields={VIDEO_FIELDS} action={updateVideo.bind(null, v.id)} submitLabel="Dəyişiklikləri saxla" cancelHref="/admin/videolar/"
        initial={{
          source: v.youtubeId ? "youtube" : "fayl", link: v.youtubeId ? youtubeLink(v.youtubeId) : "", file: v.fileId ?? "", poster: v.poster ?? "",
          pages: v.pages.join(" "), title: v.title, place: v.place ?? "", description: v.description ?? "",
        }} />
    </>
  );
}
