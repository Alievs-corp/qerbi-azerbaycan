import { DisplayTitle } from "@/components/DisplayTitle";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { PillButton } from "@/components/PillButton";
import { getContact } from "@/lib/content";
import { connection } from "next/server";

// Lives outside the (site) group, so it brings the site chrome itself.
export const dynamic = "force-dynamic";

export default async function NotFound() {
  await connection();
  return (
    <div className="site min-h-dvh">
      <Header contact={await getContact()} />
      <main id="main">
        <section className="px-5 pb-28 pt-44 md:px-10">
          <div className="mx-auto max-w-[90rem]">
            <p data-reveal="rise" className="eyebrow">404</p>
            <DisplayTitle as="h1" text="Səhifə tapılmadı" className="mt-5" />
            <p data-reveal="rise" className="lead-caps mt-6 max-w-lg text-bone/75">Bu ünvanda səhifə yoxdur. Ola bilər ki, link köhnə saytdandır və ya səhv yazılıb.</p>
            <PillButton href="/" className="mt-8">Ana səhifəyə qayıt →</PillButton>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
