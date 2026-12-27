import type { Metadata } from "next";
import { PageAds } from "@/components/PageAds";
import { PageHero } from "@/components/PageHero";
import { photo } from "@/lib/photo";
import { getCredits } from "@/lib/content";
import { staticMeta } from "@/lib/seo";

export const metadata: Metadata = staticMeta("/foto-menbeleri/", "Foto mənbələri");

export default function Page() {
  return (
    <>
      <PageHero title="Foto mənbələri" image="/media/landscapes/goyce.jpg"
        lead="Saytdakı mənzərə fotoşəkilləri Wikimedia Commons-dan açıq lisenziya ilə götürülüb. Tarixi şəkillər qerbiazerbaycan.az arxivindəndir." />
      <PageAds page="/foto-menbeleri/">
      <section className="mx-auto max-w-[95rem] px-5 py-16 md:px-10">
        <ul className="grid grid-cols-1 gap-10 md:grid-cols-2">
          {getCredits().map((c) => (
            <li key={c.file} data-reveal="rise" className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 break-words md:grid-cols-[8rem_minmax(0,1fr)] md:gap-5">
              <img {...photo(c.file, "8rem")} alt="" loading="lazy" className="h-auto w-full" />
              <div>
                <p className="font-display text-xl">{c.author}</p>
                <p className="text-sm text-bone/70">{c.license}</p>
                <a href={c.source} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-bone underline underline-offset-4">Wikimedia Commons səhifəsi</a>
              </div>
            </li>
          ))}
        </ul>
      </section>
      </PageAds>
    </>
  );
}
