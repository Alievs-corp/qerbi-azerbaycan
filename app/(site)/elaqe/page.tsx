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
      <PageHero title={page.title} image="/media/landscapes/hero-4.jpg" tone="firuze" lead={intro} />
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[22rem_1fr]">
        <div className="grid content-start gap-4">
          <a href={`tel:${PHONE.tel}`} className="rounded-3xl bg-pine p-7 text-paper transition-colors hover:bg-teal">
            <span className="text-sm text-paper/70">Telefon</span>
            <span className="mt-1 block text-3xl font-extrabold tracking-tight">{PHONE.display}</span>
          </a>
          <a href={PHONE.whatsapp} target="_blank" rel="noopener noreferrer" className="rounded-3xl bg-firuze p-7 text-white transition-opacity hover:opacity-90">
            <span className="text-sm text-white/80">WhatsApp</span>
            <span className="mt-1 block text-2xl font-extrabold tracking-tight">Yazışmağa başla</span>
          </a>
        </div>
        <div>
          <h2 className="text-3xl md:text-4xl">Bizə yazın</h2>
          <div className="mt-6"><SubmitForm action={submitMaterial} kind="Digər" /></div>
        </div>
      </section>
    </>
  );
}
