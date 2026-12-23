import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { withBase } from "@/lib/base";
import { getCredits } from "@/lib/content";

export const metadata: Metadata = { title: "Foto mənbələri" };

export default function Page() {
  return (
    <>
      <PageHero title="Foto mənbələri" image="/media/landscapes/hero-2.jpg"
        lead="Saytdakı mənzərə fotoşəkilləri Wikimedia Commons-dan açıq lisenziya ilə götürülüb. Tarixi şəkillər qerbiazerbaycan.az arxivindəndir." />
      <section className="mx-auto max-w-[95rem] px-5 py-16 md:px-10">
        <ul className="grid gap-10 md:grid-cols-2">
          {getCredits().map((c) => (
            <li key={c.file} data-reveal="rise" className="grid grid-cols-[8rem_1fr] gap-5">
              <img src={withBase(c.file)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div>
                <p className="font-display text-xl">{c.author}</p>
                <p className="text-sm text-bone/70">{c.license}</p>
                <a href={c.source} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-bone underline underline-offset-4">Wikimedia Commons səhifəsi</a>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
