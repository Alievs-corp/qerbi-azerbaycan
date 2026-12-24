import type { Metadata } from "next";
import { EmptySection } from "@/components/EmptySection";
import { PageHero } from "@/components/PageHero";
import { PillButton } from "@/components/PillButton";
import { Prose } from "@/components/Prose";
import { VideoGrid } from "@/components/VideoGrid";
import { getPage, getVideos } from "@/lib/content";
import { staticMeta } from "@/lib/seo";

export const metadata: Metadata = staticMeta("/foto-video/", "Foto və video");

export default async function Page() {
  const page = getPage("foto-video");
  const videos = await getVideos();
  if (!videos.length) return <EmptySection page={page} />;
  return (
    <>
      <PageHero title={page.title} eyebrow="Arxiv" />
      <section className="mx-auto max-w-[95rem] px-5 py-16 md:px-10 md:py-24">
        <Prose blocks={page.blocks} />
        <h2 className="sr-only">Videolar</h2>
        <VideoGrid videos={videos} className="mt-12" />
        <div className="mt-20 border-t border-bone/25 pt-8">
          <p data-reveal="rise" className="max-w-xl text-bone/70">Sizdə də fotoşəkil və ya video varsa, bizə göndərin. Redaksiya yoxladıqdan sonra burada dərc olunacaq.</p>
          <PillButton href="/material-gonder/" className="mt-6">Material göndər →</PillButton>
        </div>
      </section>
    </>
  );
}
