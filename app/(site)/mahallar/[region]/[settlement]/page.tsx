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
      <header className="border-b border-bone/10 bg-coal px-5 pb-14 pt-36 md:px-10 md:pb-16 md:pt-44">
        <div className="mx-auto max-w-[90rem]">
          <p className="caps text-bone/60">
            <Link href="/mahallar/" className="hover:text-sage">Mahallar</Link> /{" "}
            <Link href={`/mahallar/${region.slug}/`} className="hover:text-sage">{region.name}</Link> / {s.name}
          </p>
          <h1 className="hero-title mt-8">{s.name}</h1>
          {s.status && <p className="chip mt-6 border-sage/60 text-sage">Məlumatın statusu: {s.status}</p>}
        </div>
      </header>
      <div className="mx-auto max-w-[95rem] px-5 py-16 md:px-10 md:py-20">
        <div className="max-w-[68ch]">
          {onlySummary ? <p className="text-xl">{s.summary}</p> : <Prose blocks={s.body} className="text-[1.1rem] leading-[1.8]" />}
          <div className="mt-14 border-t border-bone/25 pt-8">
            <p className="text-2xl font-medium uppercase">{s.name} haqqında məlumatınız var?</p>
            <p className="mt-3 text-bone/80">Kəndin tarixi, köhnə fotoşəkillər, ailə xatirələri və sənədlər bu səhifəni tamamlayacaq.</p>
            <PillButton href="/material-gonder/" className="mt-6">Material göndər →</PillButton>
          </div>
        </div>
      </div>
    </article>
  );
}
