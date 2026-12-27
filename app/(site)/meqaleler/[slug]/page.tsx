import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard, formatDate } from "@/components/ArticleCard";
import { ArticleGallery } from "@/components/ArticleGallery";
import { PageAds } from "@/components/PageAds";
import { PhotoBackdrop } from "@/components/PhotoBackdrop";
import { Prose } from "@/components/Prose";
import { StickyPhoto } from "@/components/StickyPhoto";
import { ViewCount } from "@/components/ViewCount";
import { photo } from "@/lib/photo";
import { getArticle, getArticles } from "@/lib/content";
import { shareImage } from "@/lib/site";
import { bodyDescription, pageMeta } from "@/lib/seo";
import { JsonLd, articleJsonLd, breadcrumbJsonLd } from "@/lib/json-ld";
import { ItemVideos } from "@/components/ItemVideos";
import { Letters } from "@/components/Letters";


const CATEGORY = { tarix: { label: "Tariximiz", href: "/tariximiz/" }, "medeni-irs": { label: "Mədəni irsimiz", href: "/medeni-irs/" } };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  return a ? pageMeta(`/meqaleler/${a.slug}/`, { title: a.title, description: bodyDescription(a.body), ...shareImage(a.image) }) : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  const cat = article.categories[0];
  const more = (await getArticles(cat)).filter((a) => a.slug !== article.slug).slice(0, 3);
  return (
    <article>
      <JsonLd data={articleJsonLd(article)} />
      <JsonLd data={breadcrumbJsonLd([[CATEGORY[cat].label, CATEGORY[cat].href], [article.title, `/meqaleler/${article.slug}/`]])} />
      <header className="relative isolate overflow-clip px-5 pb-14 pt-36 md:px-10 md:pb-16 md:pt-44">
        <PhotoBackdrop name="dilican-mese" hero />
        <div className="mx-auto max-w-[90rem]">
          <p data-reveal="rise" data-shown="" className="caps flex flex-wrap items-center gap-x-2 gap-y-2 gap-y-2 text-bone/70">
            {article.categories.map((c) => (
              <Link key={c} href={CATEGORY[c].href} className="chip transition-colors duration-300 hover:border-amber hover:bg-amber hover:text-coal">{CATEGORY[c].label}</Link>
            ))}
            <time dateTime={article.date} className="chip">{formatDate(article.date)}</time>
            <ViewCount key={article.slug} slug={article.slug} initial={article.views ?? 0} />
          </p>
          <h1 data-reveal="letters" aria-label={article.title} data-shown="" className="hero-title mt-8 max-w-6xl text-[clamp(1.7rem,3.4vw,3.2rem)]"><Letters text={article.title} /></h1>
        </div>
      </header>
      {/* The photo stays halfway down the window on the left while the text scrolls past it; on phones it simply comes first. */}
      <PageAds page="meqale">
      <div className={`mx-auto max-w-[95rem] px-5 py-16 md:px-10 md:py-20 ${article.image ? "grid gap-10 md:grid-cols-[18rem_minmax(0,1fr)] lg:grid-cols-[26rem_minmax(0,1fr)] xl:max-2xl:in-[.with-side-ad]:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16" : ""}`}>
        {article.image && (
          <StickyPhoto title={article.title} note={formatDate(article.date)}>
            <img {...photo(article.image, "(min-width: 1024px) 26rem, (min-width: 768px) 18rem, 100vw")} alt="" className="h-auto max-h-[70vh] w-full rounded object-contain md:max-h-[calc(100dvh-14rem)]" />
          </StickyPhoto>
        )}
        <div>
          <Prose blocks={article.body} className="text-[1.1rem] leading-[1.8]" />
          <ArticleGallery images={article.images ?? []} title={article.title} />
          <ItemVideos videos={article.videos} />
          {article.author && <p data-reveal="rise" className="caps mt-10 border-t border-bone/20 pt-6 text-bone/70">{article.author}</p>}
        </div>
      </div>
      </PageAds>
      {more.length > 0 && (
        <section className="border-t border-bone/15">
          <div className="mx-auto max-w-[95rem] px-5 py-16 md:px-10">
            <h2 data-reveal="letters" aria-label="Digər məqalələr" className="display-title text-[clamp(1.8rem,3.5vw,3rem)]"><Letters text="Digər məqalələr" /></h2>
            <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-3">
              {more.map((a) => <div key={a.slug} data-reveal="rise"><ArticleCard article={a} /></div>)}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
