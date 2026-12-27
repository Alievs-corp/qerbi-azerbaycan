import type { Metadata } from "next";
import { EmptySection } from "@/components/EmptySection";
import { PageAds } from "@/components/PageAds";
import { PageHero } from "@/components/PageHero";
import { PhotoCard } from "@/components/PhotoCard";
import { PillButton } from "@/components/PillButton";
import { Prose } from "@/components/Prose";
import { VideoGrid } from "@/components/VideoGrid";
import { getPage, getPhotos, getVideos } from "@/lib/content";
import { staticMeta } from "@/lib/seo";

export const metadata: Metadata = staticMeta("/foto-video/", "Foto və video");

export default async function Page() {
  const page = getPage("foto-video");
  const [photos, videos] = await Promise.all([getPhotos(), getVideos("/foto-video/")]);
  if (!photos.length && !videos.length) return <EmptySection page={page} />;
  return (
    <>
      <PageHero title={page.title} eyebrow="Arxiv" />
      <PageAds page="/foto-video/">
      <section className="mx-auto max-w-[95rem] px-5 py-16 md:px-10 md:py-24">
        <Prose blocks={page.blocks} />
        {photos.length > 0 && (
          <>
            <h2 className="mt-12 font-display text-3xl md:text-4xl">Fotolar</h2>
            <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((p) => <div key={p.id} data-reveal="fade" className="min-w-0"><PhotoCard photo={p} /></div>)}
            </div>
          </>
        )}
        {videos.length > 0 && (
          <>
            <h2 className={`font-display text-3xl md:text-4xl ${photos.length ? "mt-20" : "mt-12"}`}>Videolar</h2>
            <VideoGrid videos={videos} className="mt-8" />
          </>
        )}
        <div className="mt-20 border-t border-bone/25 pt-8">
          <p data-reveal="rise" className="max-w-xl text-bone/70">Sizdə də fotoşəkil və ya video varsa, bizə göndərin. Redaksiya yoxladıqdan sonra burada dərc olunacaq.</p>
          <PillButton href="/material-gonder/" className="mt-6">Material göndər →</PillButton>
        </div>
      </section>
      </PageAds>
    </>
  );
}
