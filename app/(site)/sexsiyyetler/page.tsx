import type { Metadata } from "next";
import { PageAds } from "@/components/PageAds";
import { PageHero } from "@/components/PageHero";
import { PersonCard } from "@/components/PersonCard";
import { getPeople } from "@/lib/content";
import { PageVideos } from "@/components/PageVideos";
import { staticMeta } from "@/lib/seo";

export const metadata: Metadata = staticMeta("/sexsiyyetler/", "Şəxsiyyətlər");

export default async function Page() {
  return (
    <>
      <PageHero title="Görkəmli şəxsiyyətlər" image="/media/landscapes/hero-3.jpg"
        lead="Elm, maarif, mətbuat, incəsənət və dövlət idarəçiliyində iz qoymuş insanların həyat yolu." />
      <PageAds page="/sexsiyyetler/">
      <section className="mx-auto max-w-[95rem] px-5 py-16 md:px-10 md:py-24">
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 lg:grid-cols-5">
          {(await getPeople()).map((p) => <div key={p.slug} data-reveal="rise"><PersonCard person={p} /></div>)}
        </div>
      </section>
      </PageAds>
      <PageVideos page="/sexsiyyetler/" />
    </>
  );
}
