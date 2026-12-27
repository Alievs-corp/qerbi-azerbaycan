import type { Metadata } from "next";
import { PageAds } from "@/components/PageAds";
import { PageHero } from "@/components/PageHero";
import { getPage } from "@/lib/content";
import { Letters } from "@/components/Letters";
import { PageVideos } from "@/components/PageVideos";
import { staticMeta } from "@/lib/seo";

export const metadata: Metadata = staticMeta("/meqsed/", "Məqsəd və missiya");

/** Built from the "Layihənin əsas istiqamətləri" list and "Missiyamız" text of the project page (the old meqsed.php was 404). */
export default function Page() {
  const blocks = getPage("layihe-haqqinda").blocks;
  const goals = blocks.filter((b) => b.type === "li").map((b) => b.text.replace(/[;.]$/, ""));
  const missionAt = blocks.findIndex((b) => b.type === "h2" && b.text === "Missiyamız");
  const mission = missionAt >= 0 ? blocks.slice(missionAt + 1).filter((b) => b.type === "p") : [];
  return (
    <>
      <PageHero title="Məqsəd və missiya" image="/media/landscapes/hero-4.jpg" />
      <PageAds page="/meqsed/">
      {mission.length > 0 && (
        <section className="mx-auto max-w-[95rem] px-5 pt-16 md:px-10 md:pt-24">
          <p data-reveal="rise" className="max-w-5xl text-[clamp(1.25rem,2.2vw,1.9rem)] font-medium uppercase leading-[1.18]">{mission.map((m) => m.text).join(" ")}</p>
        </section>
      )}
      <section className="mx-auto max-w-[95rem] px-5 py-16 md:px-10 md:py-24">
        <h2 data-reveal="letters" aria-label="Layihənin əsas istiqamətləri" className="display-title text-[clamp(1.5rem,2.8vw,2.5rem)]"><Letters text="Layihənin əsas istiqamətləri" /></h2>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((g, i) => (
            <li key={g} data-reveal="rise" className="border-t border-bone/20 pt-6">
              <span className="text-[2.4rem] font-medium leading-none tracking-tight text-bone/40">{i + 1}</span>
              <p className="lead-caps mt-4 text-[0.9rem]">{g}</p>
            </li>
          ))}
        </ol>
      </section>
      </PageAds>
      <PageVideos page="/meqsed/" />
    </>
  );
}
