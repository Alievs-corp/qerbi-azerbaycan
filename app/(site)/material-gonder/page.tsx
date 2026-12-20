import type { Metadata } from "next";
import { submitMaterial } from "@/app/actions/submissions";
import { PageHero } from "@/components/PageHero";
import { SubmitForm } from "@/components/SubmitForm";
import { getPage } from "@/lib/content";
import { PHONE } from "@/lib/nav";

export const metadata: Metadata = { title: "Material göndər" };

const WHAT = [
  ["Foto", "Kəndin, evlərin, insanların köhnə fotoşəkilləri"],
  ["Sənəd", "Arxiv sənədləri, məktublar, şəhadətnamələr"],
  ["Xatirə", "Nənə və babalarınızın danışdıqları"],
  ["Araşdırma", "Məqalə, kitab və ya elmi iş"],
  ["Xəritə", "Köhnə xəritələr və planlar"],
];

export default function Page() {
  const page = getPage("material-gonder");
  return (
    <>
      <PageHero title={page.title} image="/media/landscapes/hero-3.jpg" tone="zeferan" lead={page.blocks[0]?.text} />
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[1fr_22rem]">
        <SubmitForm action={submitMaterial} />
        <aside className="grid content-start gap-6">
          <div className="rounded-3xl bg-pine p-7 text-paper">
            <h2 className="text-xl">Nə göndərə bilərsiniz</h2>
            <ul className="mt-4 grid gap-3">
              {WHAT.map(([k, t]) => (
                <li key={k}><span className="font-semibold text-zeferan">{k}.</span> <span className="text-paper/80">{t}</span></li>
              ))}
            </ul>
          </div>
          <p className="px-2 text-ink/75">
            Redaksiya hər materialı yoxlayır və dərc etməzdən əvvəl sizinlə əlaqə saxlayır. Sualınız varsa, zəng edin:{" "}
            <a href={`tel:${PHONE.tel}`} className="font-semibold text-ink underline-offset-4 hover:underline">{PHONE.display}</a>
          </p>
        </aside>
      </section>
    </>
  );
}
