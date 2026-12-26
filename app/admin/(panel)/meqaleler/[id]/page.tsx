import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteArticle, updateArticle } from "@/app/actions/articles";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { blocksToText } from "@/lib/blocks";
import { prisma } from "@/lib/db";
import { rowId } from "@/lib/row-id";
import { youtubeLines } from "@/lib/youtube";
import type { Block } from "@/lib/types";

export const metadata: Metadata = { title: "Məqaləni redaktə et" };
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = rowId((await params).id);
  const a = id ? await prisma.article.findUnique({ where: { id } }) : null;
  if (!a) notFound();
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">Məqaləni redaktə et</h1>
          {a.published && (
            <Link href={`/meqaleler/${a.slug}/`} className="mt-2 inline-block text-sm underline hover:text-teal">Saytda bax</Link>
          )}
        </div>
        <DeleteButton action={deleteArticle.bind(null, a.id)} label="Məqaləni sil" confirmText={`"${a.title}" silinsin? Bunu geri qaytarmaq olmur.`} />
      </div>
      <ArticleForm
        action={updateArticle.bind(null, a.id)}
        submitLabel="Dəyişiklikləri saxla"
        initial={{
          title: a.title, slug: a.slug, date: a.date.toISOString().slice(0, 10), categories: a.categories,
          image: a.image ?? "", images: a.images, author: a.author ?? "", body: blocksToText(a.body as Block[]), videos: youtubeLines(a.videos), published: a.published,
        }}
      />
    </>
  );
}
