import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getContact } from "@/lib/content";
import { NavProgress } from "@/components/NavProgress";
import { VisitPing } from "@/components/VisitPing";
import { JsonLd, siteJsonLd } from "@/lib/json-ld";

/** Rendered per request: the Docker image is built without a database, and admin edits show at once. */
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="site min-h-dvh">
      <JsonLd data={siteJsonLd()} />
      <NavProgress />
      <VisitPing />
      <Header contact={await getContact()} />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
