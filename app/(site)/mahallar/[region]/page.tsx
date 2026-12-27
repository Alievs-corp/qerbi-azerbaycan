import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { PillButton } from "@/components/PillButton";
import { getRegion } from "@/lib/content";
import { shareImage } from "@/lib/site";
import { indexing, pageMeta, regionDescription } from "@/lib/seo";
import { JsonLd, breadcrumbJsonLd } from "@/lib/json-ld";
import { ItemVideos } from "@/components/ItemVideos";
import { WithSideAd } from "@/components/WithSideAd";
import { Letters } from "@/components/Letters";


type Params = { params: Promise<{ region: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const r = await getRegion((await params).region);
  return r ? pageMeta(`/mahallar/${r.slug}/`, { title: `${r.name} mahalı`, description: regionDescription(r), ...indexing(r), ...shareImage(r.image) }) : {};
}

export default async function Page({ params }: Params) {
  const region = await getRegion((await params).region);
  if (!region) notFound();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([["Mahallar və kəndlər", "/mahallar/"], [region.name, `/mahallar/${region.slug}/`]])} />
      <PageHero title={region.name} image={region.image ?? "/media/landscapes/hero-1.jpg"} lead={region.summary}>
        <p className="caps mt-6 text-bone/60"><Link href="/mahallar/" className="transition-colors duration-300 hover:text-amber">Mahallar</Link> / {region.name}</p>
      </PageHero>
      <WithSideAd place="mahal">
      <section className="mx-auto max-w-[95rem] px-5 py-16 md:px-10 md:py-24">
        {region.source && <p data-reveal="rise" className="max-w-2xl lead-caps border-l border-amber pl-4 text-bone/75">{region.source}</p>}
        {region.settlements.length ? (
          <>
            <h2 data-reveal="letters" aria-label="Kəndlər və yaşayış məntəqələri" className="display-title mt-12 text-[clamp(1.8rem,3.5vw,3rem)]"><Letters text="Kəndlər və yaşayış məntəqələri" /></h2>
            <ul className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {region.settlements.map((s) => (
                <li key={s.slug} data-reveal="rise" className="border-t border-bone/20">
                  <Link href={`/mahallar/${region.slug}/${s.slug}/`} className="group block py-4">
                    <span className="card-title font-display text-2xl">{s.name}</span>
                    <span className="mt-1 block text-sm text-bone/65">{s.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="mt-12 max-w-2xl border-t border-bone/25 pt-8">
            <p data-reveal="rise" className="font-display text-2xl">Bu mahalın kəndləri hələ əlavə edilməyib.</p>
            <p data-reveal="rise" className="mt-3 text-bone/80">Kəndlərin adları, tarixi və xatirələri haqqında məlumatınız varsa, bizə göndərin.</p>
            <PillButton href="/material-gonder/" className="mt-6">Material göndər</PillButton>
          </div>
        )}
        <ItemVideos videos={region.videos} />
      </section>
      </WithSideAd>
    </>
  );
}
