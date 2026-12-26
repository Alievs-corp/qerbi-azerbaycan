import type { Metadata } from "next";
import { ArticleGrid } from "@/components/ArticleGrid";
import { PageHero } from "@/components/PageHero";
import { getArticles } from "@/lib/content";
import { PageVideos } from "@/components/PageVideos";
import { staticMeta } from "@/lib/seo";

export const metadata: Metadata = staticMeta("/medeni-irs/", "Mədəni irsimiz");

export default async function Page() {
  return (
    <>
      <PageHero title="Mədəni irsimiz" image="/media/landscapes/hero-4.jpg"
        lead="Teatr, mətbuat, ədəbiyyat, memarlıq və xalq yaradıcılığı: Qərbi Azərbaycanın mədəni irsi və onu yaradan insanlar." />
      <section className="mx-auto max-w-[95rem] px-5 py-16 md:px-10 md:py-24">
        <ArticleGrid articles={await getArticles("medeni-irs")} />
      </section>
      <PageVideos page="/medeni-irs/" />
    </>
  );
}
