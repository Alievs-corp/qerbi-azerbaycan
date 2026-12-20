import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { getPage } from "@/lib/content";

export const metadata: Metadata = { title: "Məqsəd və missiya" };

/** Built from the "Layihənin əsas istiqamətləri" list and "Missiyamız" text of the project page (the old meqsed.php was 404). */
export default function Page() {
  const blocks = getPage("layihe-haqqinda").blocks;
  const goals = blocks.filter((b) => b.type === "li").map((b) => b.text.replace(/[;.]$/, ""));
  const missionAt = blocks.findIndex((b) => b.type === "h2" && b.text === "Missiyamız");
  const mission = missionAt >= 0 ? blocks.slice(missionAt + 1).filter((b) => b.type === "p") : [];
  return (
    <>
      <PageHero title="Məqsəd və missiya" image="/media/landscapes/hero-4.jpg" />
      {mission.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pt-16 md:px-10 md:pt-24">
          <p className="max-w-4xl font-display text-3xl leading-snug md:text-4xl">{mission.map((m) => m.text).join(" ")}</p>
        </section>
      )}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-24">
        <h2 className="font-display text-3xl md:text-4xl">Layihənin əsas istiqamətləri</h2>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((g, i) => (
            <li key={g} className="rounded-3xl border border-cream/15 bg-wine-deep p-7">
              <span className="font-display text-4xl leading-none text-gold">{i + 1}</span>
              <p className="mt-4 text-lg font-semibold leading-snug">{g}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
