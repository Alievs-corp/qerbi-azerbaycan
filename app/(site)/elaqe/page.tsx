import type { Metadata } from "next";
import { submitMaterial } from "@/app/actions/submissions";
import { PageAds } from "@/components/PageAds";
import { PageHero } from "@/components/PageHero";
import { SocialLinks } from "@/components/SocialLinks";
import { SubmitForm } from "@/components/SubmitForm";
import { getContact, getPage } from "@/lib/content";
import { Letters } from "@/components/Letters";
import { PageVideos } from "@/components/PageVideos";
import { staticMeta } from "@/lib/seo";

export const metadata: Metadata = staticMeta("/elaqe/", "Əlaqə");

export default async function Page() {
  const contact = await getContact();
  const page = getPage("elaqe");
  const intro = page.blocks.find((b) => b.type === "p")?.text;
  return (
    <>
      <PageHero title={page.title} image="/media/landscapes/hero-4.jpg" lead={intro} />
      <PageAds page="/elaqe/">
      <section className="mx-auto grid max-w-[95rem] gap-10 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[22rem_1fr]">
        <div className="grid content-start gap-4">
          <a data-reveal="rise" href={`tel:${contact.tel}`} className="rounded-md bg-smoke p-7 text-bone transition-colors hover:bg-smoke/70">
            <span className="text-sm text-bone/70">Telefon</span>
            <span className="mt-1 block text-3xl font-medium tracking-tight">{contact.phone}</span>
          </a>
          <a data-reveal="rise" href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" className="rounded-md border border-bone/25 p-7 transition-colors hover:bg-smoke">
            <span className="caps text-bone/60">WhatsApp</span>
            <span className="mt-1 block text-2xl font-medium tracking-tight">Yazışmağa başla</span>
          </a>
          {contact.email && (
            <a data-reveal="rise" href={`mailto:${contact.email}`} className="rounded-md border border-bone/25 p-7 transition-colors hover:bg-smoke">
              <span className="caps text-bone/60">E-poçt</span>
              <span className="mt-1 block break-all text-xl font-medium tracking-tight">{contact.email}</span>
            </a>
          )}
          {contact.address && (
            <div data-reveal="rise" className="rounded-md border border-bone/25 p-7">
              <p className="caps text-bone/60">Ünvan</p>
              <p className="mt-1 whitespace-pre-line text-xl font-medium tracking-tight">{contact.address}</p>
            </div>
          )}
          {contact.socials.length > 0 && (
            <div data-reveal="rise" className="rounded-md border border-bone/25 p-7">
              <p className="caps text-bone/60">Sosial şəbəkələr</p>
              <SocialLinks links={contact.socials} className="mt-4" />
            </div>
          )}
        </div>
        <div>
          <h2 data-reveal="letters" aria-label="Bizə yazın" className="text-3xl md:text-4xl"><Letters text="Bizə yazın" /></h2>
          <div className="mt-6"><SubmitForm action={submitMaterial} kind="Digər" contact={contact} /></div>
        </div>
      </section>
      </PageAds>
      <PageVideos page="/elaqe/" />
    </>
  );
}
