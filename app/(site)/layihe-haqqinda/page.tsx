import type { Metadata } from "next";
import { TextPage } from "@/components/TextPage";
import { PillButton } from "@/components/PillButton";
import { getPage } from "@/lib/content";

export const metadata: Metadata = { title: "Layihə haqqında" };

export default function Page() {
  return (
    <TextPage page={getPage("layihe-haqqinda")} image="/media/landscapes/hero-3.jpg"
      aside={
        <aside className="topo-light self-start rounded-3xl bg-pine p-7 text-paper">
          <p className="font-display text-2xl leading-snug">Tarixi birlikdə qoruyaq.</p>
          <p className="mt-3 text-paper/80">Ailə arxivinizdə saxlanan foto, sənəd və xatirələri portala göndərə bilərsiniz.</p>
          <PillButton href="/material-gonder/" className="mt-6">Material göndər</PillButton>
        </aside>
      } />
  );
}
