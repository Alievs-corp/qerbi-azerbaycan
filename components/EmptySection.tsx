import type { StaticPage } from "@/lib/types";
import { PageAds } from "./PageAds";
import { PageHero } from "./PageHero";
import { PageVideos } from "./PageVideos";
import { Prose } from "./Prose";
import { PillButton } from "./PillButton";

/** A section that has no published items yet: the old intro text plus an invitation to contribute. */
export function EmptySection({ page, ctaLabel = "Material göndər", ctaHref = "/material-gonder/" }: { page: StaticPage; ctaLabel?: string; ctaHref?: string }) {
  return (
    <>
      <PageHero title={page.title} eyebrow="Arxiv" />
      <PageAds page={`/${page.slug}/`}>
      <section className="mx-auto grid max-w-[95rem] gap-12 px-5 py-16 md:grid-cols-[1fr_22rem] md:px-10 md:py-24">
        <Prose blocks={page.blocks} />
        <aside className="self-start border-t border-bone/25 pt-6">
          <p data-reveal="rise" className="text-2xl font-medium uppercase leading-[1.18]">Bu bölmə sizin materiallarınızla dolacaq.</p>
          <p data-reveal="rise" className="mt-4 text-bone/70">Fotoşəkil, sənəd, xəritə və ya xatirəniz varsa, bizə göndərin. Redaksiya yoxladıqdan sonra burada dərc olunacaq.</p>
          <PillButton href={ctaHref} className="mt-6">{ctaLabel} →</PillButton>
        </aside>
      </section>
      </PageAds>
      <PageVideos page={`/${page.slug}/`} />
    </>
  );
}
