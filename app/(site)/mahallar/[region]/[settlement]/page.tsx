import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Prose } from "@/components/Prose";
import { PillButton } from "@/components/PillButton";
import { getRegion, getRegions, getSettlement } from "@/lib/content";

export const dynamicParams = true;
export const generateStaticParams = async () =>
  (await getRegions()).flatMap((r) => r.settlements.map((s) => ({ region: r.slug, settlement: s.slug })));

type Params = { params: Promise<{ region: string; settlement: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { region, settlement } = await params;
  const s = await getSettlement(region, settlement);
  return s ? { title: `${s.name} kəndi`, description: s.summary } : {};
}

export default async function Page({ params }: Params) {
  const { region: rs, settlement: ss } = await params;
  const region = await getRegion(rs);
  const s = await getSettlement(rs, ss);
  if (!region || !s) notFound();
  const onlySummary = s.body.length === 0 || (s.body.length === 1 && s.body[0].text === s.summary);
  return (
    <article>
      <header data-page-tone="gol" data-tone="gol" className="tone-header rounded-b-[2rem] px-5 pb-14 pt-36 text-paper md:rounded-b-[2.5rem] md:px-10 md:pt-44">
        <div className="mx-auto max-w-4xl">
          <p className="text-sm text-paper/70">
            <Link href="/mahallar/" className="hover:text-chamomile">Mahallar</Link> /{" "}
            <Link href={`/mahallar/${region.slug}/`} className="hover:text-chamomile">{region.name}</Link> / {s.name}
          </p>
          <h1 className="mt-6 font-display text-5xl text-white md:text-7xl">{s.name}</h1>
          {s.status && <p className="tone-chip mt-6 inline-block px-3 py-1 text-sm font-semibold">Məlumatın statusu: {s.status}</p>}
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-5 py-16 md:px-10">
        {onlySummary ? <p className="text-xl">{s.summary}</p> : <Prose blocks={s.body} className="text-[1.1rem] leading-[1.8]" />}
        <div className="topo-light mt-14 rounded-3xl bg-pine p-8 text-paper">
          <p className="font-display text-2xl">{s.name} haqqında məlumatınız var?</p>
          <p className="mt-3 text-paper/80">Kəndin tarixi, köhnə fotoşəkillər, ailə xatirələri və sənədlər bu səhifəni tamamlayacaq.</p>
          <PillButton href="/material-gonder/" className="mt-6">Material göndər</PillButton>
        </div>
      </div>
    </article>
  );
}
