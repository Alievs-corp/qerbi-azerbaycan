import type { StaticPage } from "@/lib/types";
import { PageHero } from "./PageHero";
import { Prose } from "./Prose";
import { TicketButton } from "./TicketButton";

/** A section that has no published items yet: the old intro text plus an invitation to contribute. */
export function EmptySection({ page, ctaLabel = "Material göndər", ctaHref = "/material-gonder/" }: { page: StaticPage; ctaLabel?: string; ctaHref?: string }) {
  return (
    <>
      <PageHero title={page.title} />
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1fr_20rem] md:px-10 md:py-24">
        <Prose blocks={page.blocks} />
        <aside className="self-start bg-teal p-7 text-paper">
          <p className="font-display text-2xl leading-snug">Bu bölmə sizin materiallarınızla dolacaq.</p>
          <p className="mt-3 text-paper/80">Fotoşəkil, sənəd, xəritə və ya xatirəniz varsa, bizə göndərin. Redaksiya yoxladıqdan sonra burada dərc olunacaq.</p>
          <TicketButton href={ctaHref} className="mt-6">{ctaLabel}</TicketButton>
        </aside>
      </section>
    </>
  );
}
