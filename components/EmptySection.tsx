import type { StaticPage } from "@/lib/types";
import { PageHero } from "./PageHero";
import { Prose } from "./Prose";
import { PillButton } from "./PillButton";

/** A section that has no published items yet: the old intro text plus an invitation to contribute. */
export function EmptySection({ page, ctaLabel = "Material göndər", ctaHref = "/material-gonder/" }: { page: StaticPage; ctaLabel?: string; ctaHref?: string }) {
  return (
    <>
      <PageHero title={page.title} eyebrow="Arxiv" />
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1fr_20rem] md:px-10 md:py-24">
        <Prose blocks={page.blocks} />
        <aside className="self-start rounded-3xl border border-cream/20 bg-wine-deep p-7">
          <p className="font-display text-3xl leading-tight">Bu bölmə sizin materiallarınızla dolacaq.</p>
          <p className="mt-3 text-cream/80">Fotoşəkil, sənəd, xəritə və ya xatirəniz varsa, bizə göndərin. Redaksiya yoxladıqdan sonra burada dərc olunacaq.</p>
          <PillButton href={ctaHref} className="mt-6">{ctaLabel}</PillButton>
        </aside>
      </section>
    </>
  );
}
