import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { initials } from "@/components/PersonCard";
import { Prose } from "@/components/Prose";
import { withBase } from "@/lib/base";
import { getPeople, getPerson } from "@/lib/content";

export const dynamicParams = true;
export async function generateStaticParams() {
  return (await getPeople()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPerson((await params).slug);
  return p ? { title: p.name, description: p.body[0]?.text.slice(0, 160) } : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const person = await getPerson((await params).slug);
  if (!person) notFound();
  return (
    <article>
      <header data-page-tone="zeferan" data-tone="zeferan" className="tone-header rounded-b-[2rem] px-5 pb-14 pt-36 text-paper md:rounded-b-[2.5rem] md:px-10 md:pt-44">
        <div className="mx-auto max-w-6xl">
          <Link href="/sexsiyyetler/" className="text-sm text-paper/70 hover:text-zeferan">Bütün şəxsiyyətlər</Link>
          <h1 className="mt-6 font-display text-4xl leading-[1.05] text-white md:text-6xl" style={{ textWrap: "balance" }}>{person.name}</h1>
          {person.years && <p className="mt-4 text-xl font-semibold text-zeferan">{person.years}</p>}
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-[18rem_1fr] md:px-10 md:py-20">
        <div className="md:sticky md:top-28 md:self-start">
          {person.image ? (
            <img src={withBase(person.image)} alt={person.name} className="w-full max-w-xs rounded-2xl object-cover" />
          ) : (
            <div aria-hidden="true" className="flex aspect-[4/5] max-w-xs items-center justify-center rounded-2xl bg-teal font-display text-8xl text-chamomile/70">
              {initials(person.name)}
            </div>
          )}
        </div>
        <Prose blocks={person.body} className="text-[1.1rem] leading-[1.8]" />
      </div>
    </article>
  );
}
