import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { RegionSearch, type SearchItem } from "@/components/RegionSearch";
import { getRegions } from "@/lib/content";

export const metadata: Metadata = { title: "Mahallar və kəndlər" };

export default async function Page() {
  const regions = await getRegions();
  const items: SearchItem[] = regions.flatMap((r) => [
    { name: r.name, href: `/mahallar/${r.slug}/`, summary: r.summary, kind: "mahal" as const },
    ...r.settlements.map((s) => ({ name: s.name, href: `/mahallar/${r.slug}/${s.slug}/`, summary: s.summary, kind: "kənd" as const })),
  ]);
  return (
    <>
      <PageHero title="Mahallar və kəndlər" image="/media/landscapes/hero-1.jpg"
        lead="Qərbi Azərbaycanın tarixi mahallarını, kəndlərini, yaşayış məntəqələrini və onların yaddaşını araşdırın." />
      <section className="mx-auto max-w-[95rem] px-5 py-16 md:px-10">
        <RegionSearch items={items} />
      </section>
      <section className="mx-auto max-w-[95rem] px-5 pb-24 md:px-10">
        <h2 data-reveal="wipe" className="display-title text-[clamp(1.8rem,3.5vw,3rem)]">İrəvan xanlığının mahalları</h2>
        <ul className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {regions.map((r) => (
            <li key={r.slug} className="border-t border-bone/25">
              <Link href={`/mahallar/${r.slug}/`} className="group flex items-baseline justify-between gap-4 py-5">
                <span className="font-display text-2xl group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{r.name}</span>
                <span className="shrink-0 text-sm text-bone/60">{r.settlements.length ? `${r.settlements.length} kənd` : "kəndlər əlavə edilməyib"}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
