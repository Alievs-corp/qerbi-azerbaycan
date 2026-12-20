import type { ReactNode } from "react";
import type { Tone } from "@/lib/tones";
import type { StaticPage } from "@/lib/types";
import { PageHero } from "./PageHero";
import { Prose } from "./Prose";

/** A plain content page from the old site: photo header, readable column, optional aside. */
export function TextPage({ page, image, tone = "firuze", aside }: { page: StaticPage; image?: string; tone?: Tone; aside?: ReactNode }) {
  return (
    <>
      <PageHero title={page.title} image={image} tone={tone} />
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[1fr_20rem] md:px-10 md:py-24">
        <Prose blocks={page.blocks} className="text-[1.1rem] leading-[1.8]" />
        {aside}
      </section>
    </>
  );
}
