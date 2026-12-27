import type { ReactNode } from "react";
import type { StaticPage } from "@/lib/types";
import { PageAds } from "./PageAds";
import { PageHero } from "./PageHero";
import { PageVideos } from "./PageVideos";
import { Prose } from "./Prose";

/** A plain content page from the old site: photo header, readable column, optional aside. */
export function TextPage({ page, image, aside }: { page: StaticPage; image?: string; aside?: ReactNode }) {
  return (
    <>
      <PageHero title={page.title} image={image} eyebrow="Layihə" />
      <PageAds page={`/${page.slug}/`}>
      <section className="mx-auto grid max-w-[95rem] gap-12 px-5 py-16 md:grid-cols-[1fr_22rem] md:px-10 md:py-24">
        <Prose blocks={page.blocks} className="text-[1.1rem] leading-[1.8]" />
        {aside}
      </section>
      </PageAds>
      <PageVideos page={`/${page.slug}/`} />
    </>
  );
}
