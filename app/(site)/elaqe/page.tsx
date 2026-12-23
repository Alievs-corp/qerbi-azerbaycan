import type { Metadata } from "next";
import { submitMaterial } from "@/app/actions/submissions";
import { PageHero } from "@/components/PageHero";
import { SubmitForm } from "@/components/SubmitForm";
import { getPage } from "@/lib/content";
import { PHONE } from "@/lib/nav";

export const metadata: Metadata = { title: "Əlaqə" };

export default function Page() {
  const page = getPage("elaqe");
  const intro = page.blocks.find((b) => b.type === "p")?.text;
  return (
    <>
      <PageHero title={page.title} image="/media/landscapes/hero-4.jpg" lead={intro} />
      <section className="mx-auto grid max-w-[95rem] gap-10 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[22rem_1fr]">
        <div className="grid content-start gap-4">
          <a data-reveal="rise" href={`tel:${PHONE.tel}`} className="rounded-md bg-smoke p-7 text-bone transition-colors hover:bg-smoke/70">
            <span className="text-sm text-bone/70">Telefon</span>
            <span className="mt-1 block text-3xl font-medium tracking-tight">{PHONE.display}</span>
          </a>
          <a data-reveal="rise" href={PHONE.whatsapp} target="_blank" rel="noopener noreferrer" className="rounded-md border border-bone/25 p-7 transition-colors hover:bg-smoke">
            <span className="caps text-bone/60">WhatsApp</span>
            <span className="mt-1 block text-2xl font-medium tracking-tight">Yazışmağa başla</span>
          </a>
        </div>
        <div>
          <h2 data-reveal="wipe" className="text-3xl md:text-4xl">Bizə yazın</h2>
          <div className="mt-6"><SubmitForm action={submitMaterial} kind="Digər" /></div>
        </div>
      </section>
    </>
  );
}
