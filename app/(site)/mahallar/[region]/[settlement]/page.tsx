import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Prose } from "@/components/Prose";
import { PhotoBackdrop } from "@/components/PhotoBackdrop";
import { PillButton } from "@/components/PillButton";
import { StickyPhoto } from "@/components/StickyPhoto";
import { photo } from "@/lib/photo";
import { getRegion, getSettlement } from "@/lib/content";
import { shareImage } from "@/lib/site";
import { indexing, pageMeta, settlementDescription } from "@/lib/seo";
import { JsonLd, breadcrumbJsonLd } from "@/lib/json-ld";
import { ItemVideos } from "@/components/ItemVideos";
import { PageAds } from "@/components/PageAds";
import { Letters } from "@/components/Letters";

type Params = { params: Promise<{ region: string; settlement: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { region, settlement } = await params;
  const [r, s] = await Promise.all([getRegion(region), getSettlement(region, settlement)]);
  return r && s
    ? pageMeta(`/mahallar/${r.slug}/${s.slug}/`, { title: `${s.name} kəndi`, description: settlementDescription(s, r.name), ...indexing(s), ...shareImage(s.image) })
    : {};
}

export default async function Page({ params }: Params) {
  const { region: rs, settlement: ss } = await params;
  const region = await getRegion(rs);
  const s = await getSettlement(rs, ss);
  if (!region || !s) notFound();
  const onlySummary = s.body.length === 0 || (s.body.length === 1 && s.body[0].text === s.summary);
  return (
    <article>
      <JsonLd data={breadcrumbJsonLd([["Mahallar və kəndlər", "/mahallar/"], [region.name, `/mahallar/${region.slug}/`], [s.name, `/mahallar/${region.slug}/${s.slug}/`]])} />
      <header className="relative isolate overflow-clip px-5 pb-14 pt-36 md:px-10 md:pb-16 md:pt-44">
        <PhotoBackdrop name="dereleyez" hero />
        <div className="mx-auto max-w-[90rem]">
          <p data-reveal="rise" data-shown="" className="caps text-bone/90">
            <Link href="/mahallar/" className="transition-colors duration-300 hover:text-amber">Mahallar</Link> /{" "}
            <Link href={`/mahallar/${region.slug}/`} className="transition-colors duration-300 hover:text-amber">{region.name}</Link> / {s.name}
          </p>
          <h1 data-reveal="letters" aria-label={s.name} data-shown="" className="hero-title mt-8"><Letters text={s.name} /></h1>
          {s.status && <p data-reveal="rise" data-shown="" className="chip mt-6 [--delay:300ms] border-amber/60 text-amber">Məlumatın statusu: {s.status}</p>}
        </div>
      </header>
      <PageAds page="kend">
      <div className={`mx-auto max-w-[95rem] px-5 py-16 md:px-10 md:py-20 ${s.image ? "grid gap-10 md:grid-cols-[18rem_minmax(0,1fr)] lg:grid-cols-[26rem_minmax(0,1fr)] xl:max-2xl:in-[.with-side-ad]:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16" : ""}`}>
        {s.image && (
          <StickyPhoto title={s.name} note={region.name}>
            <img {...photo(s.image, "(min-width: 1024px) 26rem, (min-width: 768px) 18rem, 100vw")} alt={s.name} className="h-auto max-h-[70vh] w-full rounded object-contain md:max-h-[calc(100dvh-14rem)]" />
          </StickyPhoto>
        )}
        <div className="max-w-[68ch]">
          {onlySummary ? <p data-reveal="rise" className="text-xl">{s.summary}</p> : <Prose blocks={s.body} className="text-[1.1rem] leading-[1.8]" />}
          <ItemVideos videos={s.videos} />
          <div className="mt-14 border-t border-bone/25 pt-8">
            <p data-reveal="rise" className="text-2xl font-medium uppercase">{s.name} haqqında məlumatınız var?</p>
            <p data-reveal="rise" className="mt-3 text-bone/80">Kəndin tarixi, köhnə fotoşəkillər, ailə xatirələri və sənədlər bu səhifəni tamamlayacaq.</p>
            <PillButton href="/material-gonder/" className="mt-6">Material göndər →</PillButton>
          </div>
        </div>
      </div>
      </PageAds>
    </article>
  );
}
