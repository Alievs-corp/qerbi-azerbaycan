import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { PersonCard } from "@/components/PersonCard";
import { getPeople } from "@/lib/content";

export const metadata: Metadata = { title: "Şəxsiyyətlər" };

export default async function Page() {
  return (
    <>
      <PageHero title="Görkəmli şəxsiyyətlər" image="/media/landscapes/hero-3.jpg"
        lead="Elm, maarif, mətbuat, incəsənət və dövlət idarəçiliyində iz qoymuş insanların həyat yolu." />
      <section className="mx-auto max-w-[95rem] px-5 py-16 md:px-10 md:py-24">
        <div className="grid gap-x-3 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {(await getPeople()).map((p) => <div key={p.slug} data-reveal="rise"><PersonCard person={p} /></div>)}
        </div>
      </section>
    </>
  );
}
