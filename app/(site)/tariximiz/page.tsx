import type { Metadata } from "next";
import { ArticleGrid } from "@/components/ArticleGrid";
import { PageHero } from "@/components/PageHero";
import { getArticles } from "@/lib/content";

export const metadata: Metadata = { title: "Tariximiz" };

export default async function Page() {
  return (
    <>
      <PageHero title="Tariximiz" image="/media/landscapes/hero-2.jpg" tone="nar"
        lead="İrəvan xanlığından XX əsrə qədər: tarixi dövrlər, hadisələr, şəhərlər və maarif ocaqları haqqında məqalələr." />
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-24">
        <ArticleGrid articles={await getArticles("tarix")} />
      </section>
    </>
  );
}
