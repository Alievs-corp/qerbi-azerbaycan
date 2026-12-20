import type { Metadata } from "next";
import { createArticle } from "@/app/actions/articles";
import { ArticleForm } from "@/components/admin/ArticleForm";

export const metadata: Metadata = { title: "Yeni məqalə" };

export default function Page() {
  return (
    <>
      <h1 className="font-display text-4xl">Yeni məqalə</h1>
      <ArticleForm action={createArticle} submitLabel="Məqaləni yarat" />
    </>
  );
}
