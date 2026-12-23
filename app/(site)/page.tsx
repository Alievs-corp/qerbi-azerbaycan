import type { CSSProperties } from "react";
import { ArticleCard } from "@/components/ArticleCard";
import { DisplayTitle } from "@/components/DisplayTitle";
import { HeroFigures } from "@/components/HeroFigures";
import { HeroSlideshow } from "@/components/HeroSlideshow";
import { PeopleStrip } from "@/components/PeopleStrip";
import { PhotoBackdrop } from "@/components/PhotoBackdrop";
import { PillButton } from "@/components/PillButton";
import { RegionShowcase } from "@/components/RegionShowcase";
import { Scramble } from "@/components/Scramble";
import { SectionCard } from "@/components/SectionCard";
import { Timeline } from "@/components/Timeline";
import { withBase } from "@/lib/base";
import { getLatestArticles, getPeople, getRegions, getTimeline } from "@/lib/content";
import { showcaseRegions } from "@/lib/showcase";
import { Letters } from "@/components/Letters";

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

const GATHER = ["Tarixi mənbələr", "Arxiv sənədləri", "Köhnə fotoşəkillər", "Ailə xatirələri"];

export default async function Home() {
  const [latest, people, regions] = await Promise.all([getLatestArticles(8), getPeople(), getRegions()]);
  // One entry per name: the figure on the cover and the list further down always agree.
  const mahals = showcaseRegions(regions);
  const timeline = await getTimeline();
  const years = { from: Number(timeline[0].year), to: Number(timeline[timeline.length - 1].year) };
  return (
    <>
      {/* Cover: full-bleed landscape, capitals top left, a caps paragraph and three linked figures bottom left, photo numbers on the right */}
      <section className="relative isolate flex min-h-[100svh] flex-col justify-between overflow-hidden px-5 pb-8 pt-32 md:px-10 md:pb-10 md:pt-40">
        <HeroSlideshow images={LANDSCAPES} className="-z-20" numbered />
        <div className="photo-shade absolute inset-0 -z-10" />
        <div className="mx-auto w-full max-w-[90rem]">
          <h1 data-reveal="letters" aria-label="Qərbi Azərbaycanın tarixi yaddaşı" data-shown="" className="hero-title max-w-[20ch]"><Letters text="Qərbi Azərbaycanın tarixi yaddaşı" /></h1>
        </div>
        <div className="mx-auto mt-16 w-full max-w-[90rem]">
          <p className="lead-caps max-w-[34rem] text-bone/90">
            <Scramble text="Mahalların, kəndlərin və insanların tarixi yaddaşı. Tarixi mənbələri, arxiv sənədlərini, köhnə fotoları və ailə xatirələrini bir yerdə toplayırıq." />
          </p>
          <HeroFigures regions={mahals.length} people={people.length} {...years} timelineId="tarixin-yolu" />
        </div>
      </section>

      {/* Mission, over the Zangezur mountains: big capitals left, then a row of what we gather */}
      <section className="relative isolate overflow-clip px-5 pb-14 pt-24 md:px-10 md:pt-32">
        <PhotoBackdrop name="zengezur" />
        <div className="mx-auto max-w-[90rem]">
          <DisplayTitle text="Keçmişi qoruyuruq, gələcəyə ötürürük:" className="max-w-[18ch]" />
          <p data-reveal="rise" className="lead-caps mt-8 max-w-xl text-bone/90">
            Qərbi Azərbaycanın tarixini, mahallarını, kəndlərini və insanlarını sənədlər və xatirələr əsasında rəqəmsal arxivdə qoruyuruq ki, gələcək nəsillər öz köklərini tanısın.
          </p>
          <PillButton href="/layihe-haqqinda/" className="mt-8">Layihə haqqında →</PillButton>
          <ul data-reveal="up" className="caps mt-24 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-bone/30 pt-5 text-bone/90 md:grid-cols-4">
            {GATHER.map((g) => <li key={g}><span aria-hidden="true" className="mr-2 text-amber">+</span>{g}</li>)}
          </ul>
        </div>
      </section>

      {/* Sections, on white: a caps statement, then the photo strip */}
      <section aria-labelledby="sections-title" className="light px-5 py-24 md:px-10 md:py-32">
        <div className="mx-auto max-w-[90rem]">
          <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <h2 id="sections-title" data-reveal="letters" aria-label="Tarixdən xəritələrə, sənədlərdən xatirələrə: portalın bölmələri" className="display-title max-w-[30ch] text-[clamp(1.5rem,2.8vw,2.5rem)]"><Letters text="Tarixdən xəritələrə, sənədlərdən xatirələrə: portalın bölmələri" /></h2>
            <p data-reveal="rise" className="caps text-ink/55">{String(SECTIONS.length).padStart(2, "0")} bölmə</p>
          </div>
          </div>
        {/* A row of photos that runs off the right edge and scrolls sideways. */}
        <ul data-reveal="fade" className="-mr-5 mt-14 flex max-w-[90rem] snap-x gap-3 overflow-x-auto pb-4 pr-5 [scrollbar-width:thin] md:-mr-10 min-[95rem]:mx-auto md:pr-10">
          {SECTIONS.map((s, i) => (
            <li key={s.href} style={{ "--stagger": `${Math.min(i, 5) * 160}ms` } as CSSProperties} className="w-[60vw] shrink-0 snap-start sm:w-[15rem] lg:w-[16rem]"><SectionCard {...s} index={i + 1} /></li>
          ))}
        </ul>
      </section>

      {/* Timeline */}
      <section id="tarixin-yolu" tabIndex={-1} className="outline-none relative isolate overflow-clip px-5 py-24 md:px-10 md:py-32">
        <PhotoBackdrop name="dereleyez" />
        <div className="mx-auto max-w-[90rem]">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <DisplayTitle text="Tarixin yolu" />
            <p data-reveal="rise" className="chip">{years.from} — {years.to}</p>
          </div>
          <Timeline points={timeline} />
        </div>
      </section>

      {/* Regions */}
      <RegionShowcase regions={mahals} images={LANDSCAPES} />

      {/* People: a centred caps statement on white, the portraits below */}
      <section>
        <div className="light px-5 pb-12 pt-24 text-center md:pt-32">
          <h2 data-reveal="letters" aria-label="Görkəmli şəxsiyyətlər: elm, maarif, mətbuat, incəsənət və dövlət idarəçiliyində iz qoymuş insanlar" className="mx-auto max-w-4xl text-[clamp(1.25rem,2.1vw,1.8rem)] font-medium uppercase leading-[1.18]"><Letters text="Görkəmli şəxsiyyətlər: elm, maarif, mətbuat, incəsənət və dövlət idarəçiliyində iz qoymuş insanlar" /></h2>
          <PillButton href="/sexsiyyetler/" onLight className="mt-9">Bütün şəxsiyyətlər →</PillButton>
        </div>
        <div className="light pb-24 md:pb-32">
          <PeopleStrip people={people} />
        </div>
      </section>

      {/* Share your village */}
      <section className="relative isolate overflow-clip px-5 py-28 md:px-10 md:py-40">
        <img src={withBase("/media/landscapes/dilican.jpg")} alt="" loading="lazy" className="graded drift absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="photo-shade absolute inset-0 -z-10" />
        <div className="mx-auto max-w-[90rem]">
          <p data-reveal="rise" className="eyebrow">Ortaq tariximizi qoruyaq</p>
          <DisplayTitle text="Öz kəndinin tarixini yaşat" className="mt-5 max-w-[14ch]" />
          <p data-reveal="rise" className="lead-caps mt-8 max-w-lg text-bone/90">
            Doğulduğunuz kəndin tarixini, ailə fotolarınızı, nənə və babalarınızın xatirələrini və tarixi sənədlərinizi bizimlə paylaşın.
          </p>
          <PillButton href="/material-gonder/" className="mt-8">Öz tarixini paylaş →</PillButton>
        </div>
      </section>

      {/* Latest, on white */}
      <section className="light">
        <div className="mx-auto max-w-[95rem] px-5 py-24 md:px-10 md:py-32">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <DisplayTitle text="Son yeniliklər" />
            <PillButton href="/tariximiz/" onLight>Bütün məqalələr →</PillButton>
          </div>
          <div className="mt-14 grid gap-x-3 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {latest.map((a) => <div key={a.slug} data-reveal="fade"><ArticleCard article={a} onLight /></div>)}
          </div>
        </div>
        <div className="border-t border-ink/10 px-5 py-24 md:px-10 md:py-28">
          <div className="mx-auto grid max-w-[90rem] gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <DisplayTitle text="Sizin də paylaşacağınız bir tarix var?" className="max-w-[18ch]" />
            <div>
              <p data-reveal="rise" className="lead-caps max-w-sm text-ink/70">Tarixi fotoşəkillərinizi, sənədlərinizi, araşdırmalarınızı və ailə xatirələrinizi rəqəmsal arxivimizə təqdim edin.</p>
              <PillButton href="/material-gonder/" onLight className="mt-6">Material göndər →</PillButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
