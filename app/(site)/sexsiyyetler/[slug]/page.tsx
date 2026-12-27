import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { initials } from "@/components/PersonCard";
import { PageAds } from "@/components/PageAds";
import { PhotoBackdrop } from "@/components/PhotoBackdrop";
import { Prose } from "@/components/Prose";
import { StickyPhoto } from "@/components/StickyPhoto";
import { photo } from "@/lib/photo";
import { getPerson } from "@/lib/content";
import { shareImage } from "@/lib/site";
import { bodyDescription, pageMeta } from "@/lib/seo";
import { JsonLd, breadcrumbJsonLd, personJsonLd } from "@/lib/json-ld";
import { ItemVideos } from "@/components/ItemVideos";
import { Letters } from "@/components/Letters";


export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPerson((await params).slug);
  return p ? pageMeta(`/sexsiyyetler/${p.slug}/`, { title: p.name, description: bodyDescription(p.body), ...shareImage(p.image) }) : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const person = await getPerson((await params).slug);
  if (!person) notFound();
  return (
    <article>
      <JsonLd data={personJsonLd(person)} />
      <JsonLd data={breadcrumbJsonLd([["Şəxsiyyətlər", "/sexsiyyetler/"], [person.name, `/sexsiyyetler/${person.slug}/`]])} />
      <header className="relative isolate overflow-clip px-5 pb-14 pt-36 md:px-10 md:pb-16 md:pt-44">
        <PhotoBackdrop name="zengezur" hero />
        <div className="mx-auto max-w-[90rem]">
          <Link data-reveal="rise" data-shown="" href="/sexsiyyetler/" className="btn-line">← Bütün şəxsiyyətlər</Link>
          <h1 data-reveal="letters" aria-label={person.name} data-shown="" className="hero-title mt-8 max-w-6xl"><Letters text={person.name} /></h1>
          {person.years && <p data-reveal="rise" data-shown="" className="chip mt-6 [--delay:300ms]">{person.years}</p>}
        </div>
      </header>
      <PageAds page="sexsiyyet">
      <div className="mx-auto grid max-w-[95rem] gap-12 px-5 py-16 md:grid-cols-[18rem_minmax(0,1fr)] lg:grid-cols-[22rem_minmax(0,1fr)] xl:max-2xl:in-[.with-side-ad]:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16 md:px-10 md:py-20">
        <StickyPhoto title={person.name} note={person.years}>
          {person.image ? (
            <img {...photo(person.image, "(min-width: 1024px) 22rem, (min-width: 768px) 18rem, 100vw")} alt={person.name} className="h-auto max-h-[70vh] w-full rounded object-contain grayscale md:max-h-[calc(100dvh-14rem)]" />
          ) : (
            <div aria-hidden="true" className="flex aspect-[4/5] items-center justify-center rounded bg-smoke text-8xl font-medium text-bone/30">
              {initials(person.name)}
            </div>
          )}
        </StickyPhoto>
        <div>
          <Prose blocks={person.body} className="text-[1.1rem] leading-[1.8]" />
          <ItemVideos videos={person.videos} />
        </div>
      </div>
      </PageAds>
    </article>
  );
}
