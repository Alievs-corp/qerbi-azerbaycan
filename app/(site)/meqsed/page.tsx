import type { Metadata } from "next";
import { NumberedCard } from "@/components/NumberedCard";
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
      <PageHero title="Məqsəd və missiya" image="/media/landscapes/hero-4.jpg" accents={[0, 10]} />
      {mission.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pt-16 md:px-10 md:pt-24">
          <p className="max-w-4xl font-display text-3xl leading-snug md:text-4xl">{mission.map((m) => m.text).join(" ")}</p>
        </section>
      )}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-24">
        <h2 className="font-display text-3xl md:text-4xl">Layihənin əsas istiqamətləri</h2>
        <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((g, i) => <NumberedCard key={g} n={i + 1} title={g} />)}
        </div>
      </section>
    </>
  );
}
