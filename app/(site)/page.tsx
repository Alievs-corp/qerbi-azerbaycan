import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { DisplayTitle } from "@/components/DisplayTitle";
import { HeroSlideshow } from "@/components/HeroSlideshow";
import { PeopleStrip } from "@/components/PeopleStrip";
import { RegionShowcase } from "@/components/RegionShowcase";
import { RoadTimeline } from "@/components/RoadTimeline";
import { SectionCard } from "@/components/SectionCard";
import { PillButton } from "@/components/PillButton";
import { withBase } from "@/lib/base";
import { showcaseRegions } from "@/lib/showcase";
import { getLatestArticles, getPeople, getRegions, getTimeline } from "@/lib/content";
import { SECTION_TONE } from "@/lib/tones";

const LANDSCAPES = ["/media/landscapes/hero-1.jpg", "/media/landscapes/hero-2.jpg", "/media/landscapes/hero-3.jpg", "/media/landscapes/hero-4.jpg"];

const SECTIONS = [
  { title: "Tariximiz", text: "Tarixi dövrlər, hadisələr və araşdırmalar", href: "/tariximiz/", image: "/media/7941aec7112270fb5f3ad279661e1ee0.jpg" },
  { title: "Mahallar və kəndlər", text: "Qərbi Azərbaycanın kəndləri, mahalları və toponimləri", href: "/mahallar/", image: "/media/landscapes/hero-4.jpg" },
  { title: "Şəxsiyyətlər", text: "Tarixi şəxsiyyətlər, alimlər və görkəmli insanlar", href: "/sexsiyyetler/", image: "/media/840a055f7004cb4d205167333ff3b651.jpg" },
  { title: "Mədəni irsimiz", text: "Adət-ənənələr, memarlıq və milli dəyərlər", href: "/medeni-irs/", image: "/media/83183b848afa37e0cc55744ec9131b1d.jpg" },
  { title: "Tarixi xəritələr", text: "Tarixi coğrafiya və yaşayış məntəqələrinin xəritələri", href: "/xeriteler/", image: "/media/7ef09875a99d42827c173ebbf889b7fb.jpg" },
  { title: "Sənədlər və arxiv", text: "Tarixi sənədlər, fotoşəkillər və arxiv materialları", href: "/senedler/", image: "/media/eb41779215b6e7e8b1a4f6fb90918635.jpg" },
  { title: "Araşdırmalar", text: "Elmi məqalələr və tarixi tədqiqatlar", href: "/arasdirmalar/", image: "/media/fb0f8ff4cd3ec62ff0b495582913095c.jpg" },
  { title: "Foto və video", text: "Tarixi görüntülər, müsahibələr və videolar", href: "/foto-video/", image: "/media/f2693a4c5357c7caf57fd87967595b53.jpg" },
  { title: "Xatirələr", text: "Ailə tarixləri və nəsildən-nəslə ötürülən xatirələr", href: "/xatireler/", image: "/media/d19e9969786ba552bc23d1a595ee2795.jpg" },
];

export default async function Home() {
  const [latest, people, regions] = await Promise.all([getLatestArticles(6), getPeople(), getRegions()]);
  return (
    <>
      {/* Hero: the road through history */}
      <section className="relative isolate overflow-hidden bg-pine text-paper">
        <HeroSlideshow images={LANDSCAPES} />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(15_42_38/0.9)_8%,rgb(15_42_38/0.35)_50%,rgb(200_50_74/0.2))]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-pine to-transparent" />
        <div className="mx-auto grid min-h-[100svh] max-w-7xl gap-14 px-5 pb-16 pt-36 md:px-10 lg:grid-cols-[1.3fr_1fr] lg:items-center lg:pt-28">
          <div>
            <DisplayTitle as="h1" text="Qərbi Azərbaycanın tarixi yaddaşı" className="lg:text-[clamp(3rem,5.4vw,5.6rem)]" />
            <p className="mt-8 max-w-md text-lg leading-relaxed text-paper/90">
              Tarixi mənbələri, mahalları, kəndləri, görkəmli şəxsiyyətləri və ailə xatirələrini vahid rəqəmsal məkanda toplayırıq.
            </p>
            <PillButton href="/mahallar/" className="mt-8">Mahalları kəşf et</PillButton>
          </div>
          <RoadTimeline points={getTimeline()} />
        </div>
      </section>

      {/* About */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 md:grid-cols-[1fr_1fr] md:px-10 md:py-28">
        <DisplayTitle text="Keçmişi qorumaq, gələcəyə çatdırmaq" tone="dark" />
        <div className="self-end">
          <p className="text-lg leading-relaxed text-ink/85">
            Qərbi Azərbaycanın tarixi və mədəni irsini qorumaq, araşdırmaq və gələcək nəsillərə çatdırmaq məqsədilə tarixi məlumatlar,
            arxiv sənədləri, fotoşəkillər, xəritələr və ailə xatirələri burada toplanır.
          </p>
          <PillButton href="/layihe-haqqinda/" variant="dark" className="mt-8">Layihə haqqında</PillButton>
        </div>
      </section>

      {/* Sections */}
      <section className="mx-auto max-w-7xl px-5 pb-24 md:px-10">
        <h2 className="font-display text-4xl md:text-5xl">Portalın bölmələri</h2>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 lg:grid-cols-3">
          {SECTIONS.map((s) => <SectionCard key={s.href} {...s} tone={SECTION_TONE[s.href]} />)}
        </div>
      </section>

      {/* Regions */}
      <RegionShowcase regions={showcaseRegions(regions)} images={LANDSCAPES} />

      {/* People */}
      <section className="py-24">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-5 md:px-10">
          <h2 className="font-display text-4xl md:text-5xl">Görkəmli şəxsiyyətlər</h2>
          <Link href="/sexsiyyetler/" className="text-teal underline-offset-4 hover:underline">Bütün şəxsiyyətlər</Link>
        </div>
        <div className="mt-12">
          <PeopleStrip people={people} />
        </div>
      </section>

      {/* Share your village */}
      <section data-tone="zeferan" className="relative isolate overflow-hidden bg-pine text-paper">
        <img src={withBase("/media/landscapes/hero-3.jpg")} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="hero-wash absolute inset-0 -z-10" />
        <div className="mx-auto max-w-7xl px-5 py-28 md:px-10 md:py-40">
          <DisplayTitle text="Öz kəndinin tarixini yaşat" className="max-w-3xl text-white" />
          <p className="mt-8 max-w-lg text-lg text-paper/90">
            Doğulduğunuz kəndin tarixini, ailə fotolarınızı, nənə və babalarınızın xatirələrini və tarixi sənədlərinizi bizimlə paylaşın.
          </p>
          <PillButton href="/material-gonder/" className="mt-8">Öz tarixini paylaş</PillButton>
        </div>
      </section>

      {/* Latest */}
      <section className="relative isolate bg-[linear-gradient(135deg,#0f2a26_0%,#123b52_55%,#4a1f45_100%)] text-paper">
        <div aria-hidden="true" className="topo-light absolute inset-0 -z-10" />
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-display text-4xl md:text-5xl">Son yeniliklər</h2>
            <Link href="/tariximiz/" className="rounded-full bg-white/10 px-4 py-2 font-semibold hover:bg-white hover:text-pine">Bütün məqalələr</Link>
          </div>
          <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {latest.map((a) => <ArticleCard key={a.slug} article={a} tone="dark" />)}
          </div>
        </div>
      </section>

      {/* Final call */}
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-32">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr] md:items-end">
          <DisplayTitle text="Sizin də paylaşacağınız bir tarix var?" tone="dark" />
          <div>
            <p className="text-lg text-ink/85">Tarixi fotoşəkillərinizi, sənədlərinizi, araşdırmalarınızı və ailə xatirələrinizi rəqəmsal arxivimizə təqdim edin.</p>
            <PillButton href="/material-gonder/" variant="dark" className="mt-8">Material göndər</PillButton>
          </div>
        </div>
      </section>
    </>
  );
}
