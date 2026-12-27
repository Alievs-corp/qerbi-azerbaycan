import type { Metadata } from "next";
import { submitMaterial } from "@/app/actions/submissions";
import { PageAds } from "@/components/PageAds";
import { PageHero } from "@/components/PageHero";
import { SubmitForm } from "@/components/SubmitForm";
import { getContact, getPage } from "@/lib/content";
import { staticMeta } from "@/lib/seo";

export const metadata: Metadata = staticMeta("/material-gonder/", "Material göndər");

const WHAT = [
  ["Foto", "Kəndin, evlərin, insanların köhnə fotoşəkilləri"],
  ["Video", "Kənd, toy, bayram və səfər çəkilişləri"],
  ["Sənəd", "Arxiv sənədləri, məktublar, şəhadətnamələr"],
  ["Xatirə", "Nənə və babalarınızın danışdıqları"],
  ["Araşdırma", "Məqalə, kitab və ya elmi iş"],
  ["Xəritə", "Köhnə xəritələr və planlar"],
];

export default async function Page() {
  const contact = await getContact();
  const page = getPage("material-gonder");
  return (
    <>
      <PageHero title={page.title} image="/media/landscapes/hero-3.jpg" lead={page.blocks[0]?.text} />
      <PageAds page="/material-gonder/">
      <section className="mx-auto grid max-w-[95rem] gap-10 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[1fr_22rem]">
        <SubmitForm action={submitMaterial} contact={contact} />
        <aside className="grid content-start gap-6">
          <div data-reveal="rise" className="rounded-md bg-smoke p-7 text-bone">
            <h2 className="text-xl">Nə göndərə bilərsiniz</h2>
            <ul className="mt-4 grid gap-3">
              {WHAT.map(([k, t]) => (
                <li key={k}><span className="font-semibold text-bone">{k}.</span> <span className="text-bone/80">{t}</span></li>
              ))}
            </ul>
          </div>
          <p data-reveal="rise" className="px-2 text-bone/75">
            Redaksiya hər materialı yoxlayır və dərc etməzdən əvvəl sizinlə əlaqə saxlayır. Sualınız varsa, zəng edin:{" "}
            <a href={`tel:${contact.tel}`} className="font-semibold text-bone underline-offset-4 hover:underline">{contact.phone}</a>
          </p>
        </aside>
      </section>
      </PageAds>
    </>
  );
}
