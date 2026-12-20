import type { Tone } from "@/lib/tones";
import type { StaticPage } from "@/lib/types";
import { PageHero } from "./PageHero";
import { Prose } from "./Prose";
import { PillButton } from "./PillButton";

/** A section that has no published items yet: the old intro text plus an invitation to contribute. */
export function EmptySection({ page, tone = "gavali", ctaLabel = "Material göndər", ctaHref = "/material-gonder/" }: { page: StaticPage; tone?: Tone; ctaLabel?: string; ctaHref?: string }) {
  return (
    <>
      <PageHero title={page.title} tone={tone} />
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1fr_20rem] md:px-10 md:py-24">
        <Prose blocks={page.blocks} />
        <aside className="topo-light self-start rounded-3xl bg-pine p-7 text-paper">
          <p className="font-display text-2xl leading-snug">Bu bölmə sizin materiallarınızla dolacaq.</p>
          <p className="mt-3 text-paper/80">Fotoşəkil, sənəd, xəritə və ya xatirəniz varsa, bizə göndərin. Redaksiya yoxladıqdan sonra burada dərc olunacaq.</p>
          <PillButton href={ctaHref} className="mt-6">{ctaLabel}</PillButton>
        </aside>
      </section>
    </>
  );
}
