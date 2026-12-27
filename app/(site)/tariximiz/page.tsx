import type { Metadata } from "next";
import { ArticleGrid } from "@/components/ArticleGrid";
import { PageAds } from "@/components/PageAds";
import { PageHero } from "@/components/PageHero";
import { getArticles } from "@/lib/content";
import { PageVideos } from "@/components/PageVideos";
import { staticMeta } from "@/lib/seo";

export const metadata: Metadata = staticMeta("/tariximiz/", "Tariximiz");

export default async function Page() {
  return (
    <>
      <PageHero title="Tariximiz" image="/media/landscapes/zengezur.jpg"
        lead="İrəvan xanlığından XX əsrə qədər: tarixi dövrlər, hadisələr, şəhərlər və maarif ocaqları haqqında məqalələr." />
      <PageAds page="/tariximiz/">
      <section className="mx-auto max-w-[95rem] px-5 py-16 md:px-10 md:py-24">
        <ArticleGrid articles={await getArticles("tarix")} />
      </section>
      </PageAds>
      <PageVideos page="/tariximiz/" />
    </>
  );
}
