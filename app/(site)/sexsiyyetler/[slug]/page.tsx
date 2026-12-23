import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { initials } from "@/components/PersonCard";
import { PhotoBackdrop } from "@/components/PhotoBackdrop";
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
      <header className="relative isolate overflow-hidden px-5 pb-14 pt-36 md:px-10 md:pb-16 md:pt-44">
        <PhotoBackdrop name="zengezur" />
        <div className="mx-auto max-w-[90rem]">
          <Link data-reveal="rise" data-shown="" href="/sexsiyyetler/" className="btn-line">← Bütün şəxsiyyətlər</Link>
          <h1 data-reveal="wipe" data-shown="" className="hero-title mt-8 max-w-6xl">{person.name}</h1>
          {person.years && <p data-reveal="rise" data-shown="" className="chip mt-6 [--delay:300ms]">{person.years}</p>}
        </div>
      </header>
      <div className="mx-auto grid max-w-[95rem] gap-12 px-5 py-16 md:grid-cols-[18rem_1fr] md:px-10 md:py-20">
        <div className="md:sticky md:top-28 md:self-start">
          {person.image ? (
            <img data-reveal="rise" src={withBase(person.image)} alt={person.name} className="h-auto max-h-[calc(100dvh-9rem)] w-auto min-w-[15rem] max-w-full rounded-md object-cover grayscale" />
          ) : (
            <div data-reveal="rise" aria-hidden="true" className="flex aspect-[4/5] max-w-xs items-center justify-center rounded-md bg-smoke text-8xl font-medium text-bone/30">
              {initials(person.name)}
            </div>
          )}
        </div>
        <Prose blocks={person.body} className="text-[1.1rem] leading-[1.8]" />
      </div>
    </article>
  );
}
