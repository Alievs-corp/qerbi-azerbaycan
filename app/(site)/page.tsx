import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { CloudEdge } from "@/components/CloudEdge";
import { DisplayTitle } from "@/components/DisplayTitle";
import { HeroSlideshow } from "@/components/HeroSlideshow";
import { PeopleStrip } from "@/components/PeopleStrip";
import { PillButton } from "@/components/PillButton";
import { RegionShowcase } from "@/components/RegionShowcase";
import { SectionCard } from "@/components/SectionCard";
import { Timeline } from "@/components/Timeline";
import { withBase } from "@/lib/base";
import { getLatestArticles, getPeople, getRegions, getTimeline } from "@/lib/content";
import { showcaseRegions } from "@/lib/showcase";

const LANDSCAPES = ["/media/landscapes/hero-1.jpg", "/media/landscapes/hero-2.jpg", "/media/landscapes/hero-3.jpg", "/media/landscapes/hero-4.jpg"];

const SECTIONS = [
  { title: "Tariximiz", href: "/tariximiz/", image: "/media/7941aec7112270fb5f3ad279661e1ee0.jpg" },
  { title: "Mahallar və kəndlər", href: "/mahallar/", image: "/media/landscapes/hero-4.jpg" },
  { title: "Şəxsiyyətlər", href: "/sexsiyyetler/", image: "/media/840a055f7004cb4d205167333ff3b651.jpg" },
  { title: "Mədəni irsimiz", href: "/medeni-irs/", image: "/media/83183b848afa37e0cc55744ec9131b1d.jpg" },
  { title: "Tarixi xəritələr", href: "/xeriteler/", image: "/media/7ef09875a99d42827c173ebbf889b7fb.jpg" },
  { title: "Sənədlər və arxiv", href: "/senedler/", image: "/media/eb41779215b6e7e8b1a4f6fb90918635.jpg" },
  { title: "Araşdırmalar", href: "/arasdirmalar/", image: "/media/fb0f8ff4cd3ec62ff0b495582913095c.jpg" },
  { title: "Foto və video", href: "/foto-video/", image: "/media/f2693a4c5357c7caf57fd87967595b53.jpg" },
  { title: "Xatirələr", href: "/xatireler/", image: "/media/d19e9969786ba552bc23d1a595ee2795.jpg" },
];

export default async function Home() {
  const [latest, people, regions] = await Promise.all([getLatestArticles(6), getPeople(), getRegions()]);
  return (
    <>
      {/* Cover: a warm landscape that clouds over into the wine page */}
      <section className="relative isolate grid min-h-[100svh] place-items-center overflow-hidden px-5 pb-80 pt-40 text-center">
        <HeroSlideshow images={LANDSCAPES} className="-z-30" />
        <div className="photo-shade absolute inset-0 -z-20" />
        <CloudEdge />
        <div>
          <p className="eyebrow">Rəqəmsal tarix arxivi</p>
          <span className="rule" />
          <h1 className="hero-title">Qərbi<br />Azərbaycan</h1>
          <p className="mx-auto mt-6 max-w-xl font-display text-[clamp(1.35rem,2.3vw,1.85rem)] leading-snug">
            Mahalların, kəndlərin və insanların tarixi yaddaşı.
          </p>
          <PillButton href="/mahallar/" className="mt-8 bg-wine-deep/35 backdrop-blur-sm">Mahalları kəşf et</PillButton>
        </div>
      </section>

      {/* About */}
      <section className="relative -mt-36 px-5 pb-24 text-center">
        <DisplayTitle text="Keçmişi qoruyuruq" />
        <span className="rule" />
        <p className="mx-auto max-w-3xl font-display text-[clamp(1.5rem,3vw,2.35rem)] leading-tight text-cream/85">
          Tarixi mənbələri, arxiv sənədlərini, köhnə fotoları və ailə xatirələrini bir yerdə toplayırıq.
        </p>
        <PillButton href="/layihe-haqqinda/" className="mt-9">Layihə haqqında</PillButton>
      </section>

      {/* Sections */}
      <section aria-labelledby="sections-title" className="mx-auto max-w-7xl px-5 pb-28 md:px-10">
        <h2 id="sections-title" className="sr-only">Portalın bölmələri</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((s) => <SectionCard key={s.href} {...s} />)}
        </div>
      </section>

      {/* Timeline */}
      <section className="mx-auto max-w-7xl px-5 pb-28 md:px-10">
        <div className="mb-12 text-center">
          <p className="eyebrow text-gold">1578 — 1928</p>
          <DisplayTitle text="Tarixin yolu" className="mt-4" />
        </div>
        <Timeline points={getTimeline()} />
      </section>

      {/* Regions */}
      <RegionShowcase regions={showcaseRegions(regions)} images={LANDSCAPES} />

      {/* People */}
      <section className="py-28">
        <div className="mx-auto max-w-7xl px-5 text-center md:px-10">
          <DisplayTitle text="Görkəmli şəxsiyyətlər" />
          <span className="rule" />
          <Link href="/sexsiyyetler/" className="caps text-gold hover:text-cream">Bütün şəxsiyyətlər</Link>
        </div>
        <div className="mt-14">
          <PeopleStrip people={people} />
        </div>
      </section>

      {/* Share your village */}
      <section className="px-3 pb-28 md:px-6">
        <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[2rem] px-5 py-28 text-center md:py-40">
          <img src={withBase("/media/landscapes/hero-3.jpg")} alt="" loading="lazy" className="warm absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-wine-deep/55" />
          <p className="eyebrow">Ortaq tariximizi qoruyaq</p>
          <span className="rule" />
          <DisplayTitle text="Öz kəndinin tarixini yaşat" />
          <p className="mx-auto mt-6 max-w-xl text-lg text-cream/90">
            Doğulduğunuz kəndin tarixini, ailə fotolarınızı, nənə və babalarınızın xatirələrini və tarixi sənədlərinizi bizimlə paylaşın.
          </p>
          <PillButton href="/material-gonder/" className="mt-8">Öz tarixini paylaş</PillButton>
        </div>
      </section>

      {/* Latest, on a cream panel */}
      <section className="rounded-t-[2.5rem] bg-cream text-ink">
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <DisplayTitle text="Son yeniliklər" className="text-wine" />
            <PillButton href="/tariximiz/" onCream>Bütün məqalələr</PillButton>
          </div>
          <div className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {latest.map((a) => <ArticleCard key={a.slug} article={a} onCream />)}
          </div>
        </div>
        <div className="border-t border-wine/15 px-5 py-24 text-center md:py-28">
          <DisplayTitle text="Sizin də paylaşacağınız bir tarix var?" className="text-wine" />
          <span className="rule text-wine" />
          <p className="mx-auto max-w-xl text-lg text-ink/80">Tarixi fotoşəkillərinizi, sənədlərinizi, araşdırmalarınızı və ailə xatirələrinizi rəqəmsal arxivimizə təqdim edin.</p>
          <PillButton href="/material-gonder/" onCream className="mt-8">Material göndər</PillButton>
        </div>
      </section>
    </>
  );
}
