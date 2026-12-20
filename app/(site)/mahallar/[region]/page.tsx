import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { PillButton } from "@/components/PillButton";
import { getRegion, getRegions } from "@/lib/content";

export const dynamicParams = true;
export async function generateStaticParams() {
  return (await getRegions()).map((r) => ({ region: r.slug }));
}

type Params = { params: Promise<{ region: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const r = await getRegion((await params).region);
  return r ? { title: `${r.name} mahalı`, description: r.summary } : {};
}

export default async function Page({ params }: Params) {
  const region = await getRegion((await params).region);
  if (!region) notFound();
  return (
    <>
      <PageHero title={region.name} image="/media/landscapes/hero-1.jpg" tone="gol" lead={region.summary}>
        <p className="mt-6 text-sm text-paper/70"><Link href="/mahallar/" className="hover:text-chamomile">Mahallar</Link> / {region.name}</p>
      </PageHero>
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-24">
        {region.source && <p className="max-w-2xl border-l-2 border-teal pl-4 text-ink/75">{region.source}</p>}
        {region.settlements.length ? (
          <>
            <h2 className="mt-12 font-display text-4xl">Kəndlər və yaşayış məntəqələri</h2>
            <ul className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {region.settlements.map((s) => (
                <li key={s.slug} className="border-t border-ink/20">
                  <Link href={`/mahallar/${region.slug}/${s.slug}/`} className="group block py-4">
                    <span className="font-display text-2xl group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{s.name}</span>
                    <span className="mt-1 block text-sm text-ink/65">{s.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="topo-light mt-12 max-w-2xl rounded-3xl bg-pine p-8 text-paper">
            <p className="font-display text-2xl">Bu mahalın kəndləri hələ əlavə edilməyib.</p>
            <p className="mt-3 text-paper/80">Kəndlərin adları, tarixi və xatirələri haqqında məlumatınız varsa, bizə göndərin.</p>
            <PillButton href="/material-gonder/" className="mt-6">Material göndər</PillButton>
          </div>
        )}
      </section>
    </>
  );
}
