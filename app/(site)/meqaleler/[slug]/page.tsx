import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard, formatDate } from "@/components/ArticleCard";
import { Prose } from "@/components/Prose";
import { withBase } from "@/lib/base";
import { getArticle, getArticles } from "@/lib/content";

export const dynamicParams = true;
export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

const CATEGORY = { tarix: { label: "Tariximiz", href: "/tariximiz/" }, "medeni-irs": { label: "Mədəni irsimiz", href: "/medeni-irs/" } };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  return a ? { title: a.title, description: a.body[0]?.text.slice(0, 160) } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  const cat = article.categories[0];
  const more = (await getArticles(cat)).filter((a) => a.slug !== article.slug).slice(0, 3);
  return (
    <article>
      <header className="bg-pine px-5 pb-14 pt-36 text-paper md:px-10 md:pt-44">
        <div className="mx-auto max-w-4xl">
          <p className="flex flex-wrap items-center gap-3 text-sm text-paper/70">
            {article.categories.map((c) => (
              <Link key={c} href={CATEGORY[c].href} className="ticket bg-chamomile px-3 py-1 font-semibold text-pine">{CATEGORY[c].label}</Link>
            ))}
            <time dateTime={article.date}>{formatDate(article.date)}</time>
          </p>
          <h1 className="mt-6 font-display text-4xl leading-[1.08] text-chamomile md:text-6xl" style={{ textWrap: "balance" }}>{article.title}</h1>
        </div>
      </header>
      {article.image && (
        <figure className="bg-pine px-5 pb-14 md:px-10">
          <img src={withBase(article.image)} alt="" className="mx-auto max-h-[70vh] w-auto max-w-full object-contain" />
        </figure>
      )}
      <div className="mx-auto max-w-4xl px-5 py-16 md:px-10 md:py-20">
        <Prose blocks={article.body} className="text-[1.1rem] leading-[1.8]" />
        {article.author && <p className="mt-10 border-t border-ink/20 pt-6 font-display text-xl italic">{article.author}</p>}
      </div>
      {more.length > 0 && (
        <section className="border-t border-ink/15">
          <div className="mx-auto max-w-7xl px-5 py-16 md:px-10">
            <h2 className="font-display text-3xl md:text-4xl">Digər məqalələr</h2>
            <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-3">
              {more.map((a) => <ArticleCard key={a.slug} article={a} />)}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
