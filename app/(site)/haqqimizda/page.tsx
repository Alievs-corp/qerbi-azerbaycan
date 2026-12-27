import type { Metadata } from "next";
import { PageAds } from "@/components/PageAds";
import { PageHero } from "@/components/PageHero";
import { Prose } from "@/components/Prose";
import { getPage } from "@/lib/content";
import { Letters } from "@/components/Letters";
import { PageVideos } from "@/components/PageVideos";
import { staticMeta } from "@/lib/seo";

export const metadata: Metadata = staticMeta("/haqqimizda/", "Haqqımızda");

const ROLE = /^(.+?):\s*(.*)$/;

export default function Page() {
  const page = getPage("haqqimizda");
  const teamAt = page.blocks.findIndex((b) => b.type === "h2");
  const intro = teamAt < 0 ? page.blocks : page.blocks.slice(0, teamAt);
  const team = teamAt < 0 ? [] : page.blocks.slice(teamAt + 1);
  return (
    <>
      <PageHero title="Haqqımızda" image="/media/landscapes/dilican.jpg" />
      <PageAds page="/haqqimizda/">
      <section className="mx-auto grid max-w-[95rem] gap-12 px-5 py-16 md:grid-cols-[1fr_22rem] md:px-10 md:py-24">
        <div>
          <h2 data-reveal="letters" aria-label={page.title} className="display-title text-[clamp(1.8rem,3.5vw,3rem)]"><Letters text={page.title} /></h2>
          <Prose blocks={intro} className="mt-8 text-[1.1rem] leading-[1.8]" />
        </div>
        {team.length > 0 && (
          <aside className="self-start border-t border-bone/40 pt-6">
            <h2 data-reveal="letters" aria-label={page.blocks[teamAt].text} className="font-display text-2xl"><Letters text={page.blocks[teamAt].text} /></h2>
            <dl className="mt-6 grid gap-5">
              {team.map((b) => {
                const m = b.text.match(ROLE);
                const name = m?.[2] ?? "";
                const vacant = !name || /^_+$/.test(name);
                return (
                  <div key={b.text} data-reveal="rise">
                    <dt className="text-sm text-bone/60">{m?.[1] ?? b.text}</dt>
                    <dd className="mt-1 font-display text-xl">
                      {vacant ? <span className="inline-block w-48 border-b border-dashed border-bone/50 align-middle" aria-label="hələ göstərilməyib" /> : name}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </aside>
        )}
      </section>
      </PageAds>
      <PageVideos page="/haqqimizda/" />
    </>
  );
}
